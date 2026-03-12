import {
    Address,
    Blockchain,
    BytesWriter,
    Calldata,
    encodeSelector,
    Map,
    OP20,
    Revert,
    SafeMath,
    Selector,
    StoredU256,
    StoredString,
    u256,
} from '@btc-vision/btc-runtime/runtime';

// Stake status enum values
const STATUS_ACTIVE: u8 = 1;
const STATUS_COMPLETED: u8 = 2;
const STATUS_FAILED: u8 = 3;
const STATUS_CLAIMED: u8 = 4;

// Reward multiplier: 10% bonus on completion (stored as 110 = 110%)
const REWARD_MULTIPLIER: u64 = 110;
const REWARD_DIVISOR: u64 = 100;

@final
export class HabitStaking extends OP20 {
    // Storage pointers
    private readonly stakesPointer: u16 = 100;
    private readonly rewardPoolPointer: u16 = 101;
    private readonly totalStakesPointer: u16 = 102;

    // Stake data maps keyed by staker address + stake index
    private stakedAmounts: Map<Address, u256> = new Map<Address, u256>();
    private stakeDeadlines: Map<Address, u64> = new Map<Address, u64>();
    private stakeStatuses: Map<Address, u8> = new Map<Address, u8>();
    private habitNames: Map<Address, string> = new Map<Address, string>();
    private completionDays: Map<Address, u64> = new Map<Address, u64>();

    // Reward pool accumulates failed stakes
    private rewardPool: StoredU256 = new StoredU256(this.rewardPoolPointer, u256.Zero);
    private totalStakesCount: StoredU256 = new StoredU256(this.totalStakesPointer, u256.Zero);

    public constructor() {
        super(
            u256.fromU64(21_000_000), // max supply: 21M tokens (Bitcoin themed)
            18,                         // decimals
            'HabitToken',               // name
            'HABIT',                    // symbol
        );
    }

    public override callMethod(method: Selector, calldata: Calldata): BytesWriter {
        switch (method) {
            case encodeSelector('createStake(string,uint256,uint64)'):
                return this.createStake(calldata);
            case encodeSelector('completeHabit()'):
                return this.completeHabit();
            case encodeSelector('claimReward()'):
                return this.claimReward(calldata);
            case encodeSelector('failHabit(address)'):
                return this.failHabit(calldata);
            case encodeSelector('getStake(address)'):
                return this.getStake(calldata);
            case encodeSelector('getRewardPool()'):
                return this.getRewardPoolBalance();
            case encodeSelector('mintTestTokens()'):
                return this.mintTestTokens();
            default:
                return super.callMethod(method, calldata);
        }
    }

    /**
     * createStake(habitName: string, amount: u256, durationDays: u64)
     * Locks user tokens into a habit stake
     */
    private createStake(calldata: Calldata): BytesWriter {
        const caller = Blockchain.tx.sender;
        const habitName = calldata.readStringWithLength();
        const amount = calldata.readU256();
        const durationDays = calldata.readU64();

        // Validate inputs
        if (amount == u256.Zero) {
            throw new Revert('Stake amount must be greater than 0');
        }
        if (durationDays == 0) {
            throw new Revert('Duration must be at least 1 day');
        }
        if (habitName.length == 0) {
            throw new Revert('Habit name cannot be empty');
        }

        // Check if user already has an active stake
        if (this.stakeStatuses.has(caller) && this.stakeStatuses.get(caller) == STATUS_ACTIVE) {
            throw new Revert('You already have an active habit stake');
        }

        // Check balance
        const balance = this.balanceOf(caller);
        if (balance < amount) {
            throw new Revert('Insufficient token balance');
        }

        // Transfer tokens to contract (lock them)
        this._transfer(caller, this.address, amount);

        // Store stake data
        const deadlineBlock = Blockchain.block.numberU64 + (durationDays * 144); // ~144 blocks/day on Bitcoin
        this.stakedAmounts.set(caller, amount);
        this.stakeDeadlines.set(caller, deadlineBlock);
        this.stakeStatuses.set(caller, STATUS_ACTIVE);
        this.habitNames.set(caller, habitName);
        this.completionDays.set(caller, durationDays);

        // Increment total stakes
        this.totalStakesCount.value = SafeMath.add(this.totalStakesCount.value, u256.fromU64(1));

        // Emit event
        const writer = new BytesWriter(32);
        writer.writeBoolean(true);
        return writer;
    }

    /**
     * completeHabit()
     * User marks their habit as completed (before deadline)
     */
    private completeHabit(): BytesWriter {
        const caller = Blockchain.tx.sender;

        if (!this.stakeStatuses.has(caller) || this.stakeStatuses.get(caller) != STATUS_ACTIVE) {
            throw new Revert('No active habit stake found');
        }

        // Mark as completed - user can now claim reward
        this.stakeStatuses.set(caller, STATUS_COMPLETED);

        const writer = new BytesWriter(32);
        writer.writeBoolean(true);
        return writer;
    }

    /**
     * claimReward()
     * User claims their stake + 10% reward after completing habit
     */
    private claimReward(calldata: Calldata): BytesWriter {
        const caller = Blockchain.tx.sender;

        if (!this.stakeStatuses.has(caller)) {
            throw new Revert('No stake found');
        }

        const status = this.stakeStatuses.get(caller);
        if (status != STATUS_COMPLETED) {
            throw new Revert('Habit not marked as completed');
        }

        const stakedAmount = this.stakedAmounts.get(caller);

        // Calculate reward: stake + 10% bonus
        const rewardAmount = SafeMath.div(
            SafeMath.mul(stakedAmount, u256.fromU64(REWARD_MULTIPLIER)),
            u256.fromU64(REWARD_DIVISOR)
        );

        // Check if reward pool has enough for the bonus
        const bonus = SafeMath.sub(rewardAmount, stakedAmount);
        if (this.rewardPool.value >= bonus) {
            // Pay from reward pool
            this.rewardPool.value = SafeMath.sub(this.rewardPool.value, bonus);
            this._transfer(this.address, caller, rewardAmount);
        } else {
            // Just return the stake without bonus
            this._transfer(this.address, caller, stakedAmount);
        }

        // Mark as claimed
        this.stakeStatuses.set(caller, STATUS_CLAIMED);

        const writer = new BytesWriter(32);
        writer.writeBoolean(true);
        return writer;
    }

    /**
     * failHabit(staker: address)
     * Can be called by anyone after deadline passes - sends stake to reward pool
     */
    private failHabit(calldata: Calldata): BytesWriter {
        const stakerAddress = calldata.readAddress();

        if (!this.stakeStatuses.has(stakerAddress)) {
            throw new Revert('No stake found for address');
        }

        const status = this.stakeStatuses.get(stakerAddress);
        if (status != STATUS_ACTIVE) {
            throw new Revert('Stake is not active');
        }

        const deadline = this.stakeDeadlines.get(stakerAddress);
        if (Blockchain.block.numberU64 < deadline) {
            throw new Revert('Deadline has not passed yet');
        }

        const stakedAmount = this.stakedAmounts.get(stakerAddress);

        // Add stake to reward pool
        this.rewardPool.value = SafeMath.add(this.rewardPool.value, stakedAmount);
        this.stakeStatuses.set(stakerAddress, STATUS_FAILED);

        const writer = new BytesWriter(32);
        writer.writeBoolean(true);
        return writer;
    }

    /**
     * getStake(staker: address)
     * Returns stake info for an address
     */
    private getStake(calldata: Calldata): BytesWriter {
        const staker = calldata.readAddress();

        const writer = new BytesWriter(200);

        if (!this.stakeStatuses.has(staker)) {
            writer.writeBoolean(false);
            return writer;
        }

        writer.writeBoolean(true);
        writer.writeU256(this.stakedAmounts.get(staker));
        writer.writeU64(this.stakeDeadlines.get(staker));
        writer.writeU8(this.stakeStatuses.get(staker));
        writer.writeStringWithLength(this.habitNames.get(staker));
        writer.writeU64(this.completionDays.get(staker));

        return writer;
    }

    /**
     * getRewardPool()
     * Returns current reward pool balance
     */
    private getRewardPoolBalance(): BytesWriter {
        const writer = new BytesWriter(32);
        writer.writeU256(this.rewardPool.value);
        return writer;
    }

    /**
     * mintTestTokens()
     * For testnet/hackathon: mint 1000 HABIT tokens to caller
     */
    private mintTestTokens(): BytesWriter {
        const caller = Blockchain.tx.sender;
        const amount = u256.fromU64(1_000_000_000_000_000_000_000); // 1000 tokens with 18 decimals
        this._mint(caller, amount);

        const writer = new BytesWriter(32);
        writer.writeBoolean(true);
        return writer;
    }
}
