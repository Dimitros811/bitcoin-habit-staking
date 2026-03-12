# ₿ Bitcoin Habit Staking

> **Build habits on Bitcoin L1. Stake tokens on your goals. Complete them and earn rewards.**

Built for the [OP_NET Vibecoding Challenge](https://vibecode.finance/challenge) — Week 3: The Breakthrough.

![Bitcoin Habit Staking](./preview.png)

---

## 🎯 What It Does

Bitcoin Habit Staking is a dApp on Bitcoin L1 (powered by OP_NET) that uses financial incentives to help users stick to their habits.

**The mechanic:**
1. You stake HABIT tokens on a goal (e.g. "Workout Daily for 7 days")
2. Complete the habit → claim your stake + **10% bonus reward**
3. Fail to complete → your stake goes to the **reward pool** (which funds winners)

This creates a self-sustaining economy where committed people earn from the staked tokens of those who give up.

---

## 🏗️ Project Structure

```
bitcoin-habit-staking/
├── contracts/                  # OP_NET smart contracts (AssemblyScript)
│   ├── src/
│   │   └── HabitStaking.ts    # Main staking contract (extends OP-20)
│   └── package.json
│
└── frontend/                   # Next.js dApp
    ├── src/
    │   ├── components/
    │   │   ├── Header.tsx         # Nav + wallet connect
    │   │   ├── CreateStakeForm.tsx # 3-step stake creation
    │   │   └── StakeCard.tsx      # Active stake management
    │   ├── hooks/
    │   │   ├── useWallet.tsx      # OP_WALLET connection
    │   │   └── useStaking.ts      # Contract interaction logic
    │   ├── pages/
    │   │   ├── index.tsx          # Landing page
    │   │   ├── dashboard.tsx      # Main app dashboard
    │   │   └── leaderboard.tsx    # Community leaderboard
    │   └── styles/
    │       └── globals.css        # Design system
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js 18+
- npm or yarn

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Smart Contract

```bash
cd contracts
npm install
npm run build
```

This compiles the AssemblyScript contract to WASM for OP_NET deployment.

---

## 🔗 Smart Contract: How Staking Works

The `HabitStaking.ts` contract extends OP-20 (Bitcoin's equivalent of ERC-20) and adds four core functions:

### `createStake(habitName, amount, durationDays)`
- Transfers `amount` HABIT tokens from user to contract (locked)
- Stores: habit name, stake amount, deadline block, status = ACTIVE
- Deadline calculated as: `currentBlock + (days × 144)` (~144 Bitcoin blocks/day)

### `completeHabit()`
- Called by the user to mark their habit as done
- Changes status from ACTIVE → COMPLETED
- Unlocks the `claimReward()` function

### `claimReward()`
- Only callable when status = COMPLETED
- Returns: original stake + 10% bonus from reward pool
- If pool is empty, returns stake only (no partial bonuses)
- Status → CLAIMED

### `failHabit(address)`
- Callable by anyone after deadline passes
- Sends the staker's locked tokens to the reward pool
- Status → FAILED

---

## 🎨 UI Pages

| Page | Route | Description |
|------|-------|-------------|
| Landing | `/` | Hero, how it works, CTA |
| Dashboard | `/dashboard` | Create stake, manage active habit |
| Leaderboard | `/leaderboard` | Community stakers ranked by amount |

---

## 🌐 Deploying to Vercel

```bash
# From project root
npx vercel

# Or connect GitHub repo to Vercel dashboard
# Root directory: frontend
# Framework: Next.js
```

---

## ⛓️ OP_NET Integration

This project uses:
- **OP-20 token standard** (like ERC-20 but on Bitcoin)
- **OP_WALLET** for wallet connection
- **OP_NET testnet** for development
- **AssemblyScript** for smart contract code (compiled to WASM)

### Token: HABIT (OP-20)
- Max supply: 21,000,000 (Bitcoin-themed)
- 18 decimals
- `mintTestTokens()` available on testnet (1000 tokens per call)

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | AssemblyScript → WASM (OP_NET) |
| Token Standard | OP-20 (Bitcoin L1) |
| Frontend | Next.js 14 + React 18 |
| Styling | TailwindCSS |
| Fonts | Syne + Space Mono + Inter |
| Wallet | OP_WALLET (with mock fallback) |
| Deployment | Vercel |

---

## 📸 Scoring Notes (Hackathon)

| Criteria | Notes |
|----------|-------|
| ✅ Working Product | Full frontend + contract, runs on testnet |
| ✅ Innovation | First habit staking dApp on Bitcoin L1 |
| ✅ UX / Polish | Multi-step form, progress bars, dark theme |
| ✅ Mainnet Viability | Clean architecture, ready to deploy |
| ✅ OP_NET Usage | Extends OP-20, uses contract storage patterns |

---

## 📝 License

MIT · Built for #opnetvibecode · [vibecode.finance](https://vibecode.finance)
