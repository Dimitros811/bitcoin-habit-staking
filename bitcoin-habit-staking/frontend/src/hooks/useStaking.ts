import { useState, useCallback } from 'react';
import { useWallet } from './useWallet';

export interface Stake {
  habitName: string;
  amount: number;
  durationDays: number;
  startDate: Date;
  deadlineDate: Date;
  status: 'active' | 'completed' | 'failed' | 'claimed';
  completedAt?: Date;
}

// Simulated contract state (would be on-chain in production)
const contractState: Map<string, Stake> = new Map();
let rewardPool = 0;

export function useStaking() {
  const { address, balance } = useWallet();
  const [stake, setStake] = useState<Stake | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [userBalance, setUserBalance] = useState(balance);

  // Sync balance from wallet
  if (userBalance !== balance && !stake) {
    setUserBalance(balance);
  }

  const simulateTx = async (): Promise<string> => {
    await new Promise(r => setTimeout(r, 1500));
    return '0x' + Array.from({ length: 64 }, () =>
      '0123456789abcdef'[Math.floor(Math.random() * 16)]
    ).join('');
  };

  const createStake = useCallback(async (
    habitName: string,
    amount: number,
    durationDays: number
  ) => {
    if (!address) throw new Error('Wallet not connected');
    if (amount > userBalance) throw new Error('Insufficient balance');
    if (stake?.status === 'active') throw new Error('Already have active stake');

    setIsLoading(true);
    try {
      const hash = await simulateTx();
      setTxHash(hash);

      const now = new Date();
      const deadline = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

      const newStake: Stake = {
        habitName,
        amount,
        durationDays,
        startDate: now,
        deadlineDate: deadline,
        status: 'active',
      };

      contractState.set(address, newStake);
      setStake(newStake);
      setUserBalance(prev => prev - amount);
      return hash;
    } finally {
      setIsLoading(false);
    }
  }, [address, userBalance, stake]);

  const completeHabit = useCallback(async () => {
    if (!address || !stake) throw new Error('No active stake');
    if (stake.status !== 'active') throw new Error('Stake not active');

    setIsLoading(true);
    try {
      const hash = await simulateTx();
      setTxHash(hash);

      const updated = { ...stake, status: 'completed' as const, completedAt: new Date() };
      contractState.set(address, updated);
      setStake(updated);
      return hash;
    } finally {
      setIsLoading(false);
    }
  }, [address, stake]);

  const claimReward = useCallback(async () => {
    if (!address || !stake) throw new Error('No stake found');
    if (stake.status !== 'completed') throw new Error('Habit not completed');

    setIsLoading(true);
    try {
      const hash = await simulateTx();
      setTxHash(hash);

      // 10% bonus reward
      const reward = Math.floor(stake.amount * 1.1);
      const updated = { ...stake, status: 'claimed' as const };
      contractState.set(address, updated);
      setStake(updated);
      setUserBalance(prev => prev + reward);
      return { hash, reward };
    } finally {
      setIsLoading(false);
    }
  }, [address, stake]);

  const failHabit = useCallback(async () => {
    if (!address || !stake) throw new Error('No stake found');
    if (stake.status !== 'active') throw new Error('Stake not active');
    if (new Date() < stake.deadlineDate) throw new Error('Deadline not passed');

    setIsLoading(true);
    try {
      const hash = await simulateTx();
      rewardPool += stake.amount;
      const updated = { ...stake, status: 'failed' as const };
      contractState.set(address, updated);
      setStake(updated);
      return hash;
    } finally {
      setIsLoading(false);
    }
  }, [address, stake]);

  const loadStake = useCallback(() => {
    if (!address) return;
    const existing = contractState.get(address);
    if (existing) setStake(existing);
  }, [address]);

  const getDaysRemaining = useCallback(() => {
    if (!stake) return 0;
    const now = new Date();
    const diff = stake.deadlineDate.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [stake]);

  const getProgressPercent = useCallback(() => {
    if (!stake) return 0;
    const total = stake.durationDays * 24 * 60 * 60 * 1000;
    const elapsed = new Date().getTime() - stake.startDate.getTime();
    return Math.min(100, Math.round((elapsed / total) * 100));
  }, [stake]);

  return {
    stake,
    isLoading,
    txHash,
    userBalance,
    rewardPool,
    createStake,
    completeHabit,
    claimReward,
    failHabit,
    loadStake,
    getDaysRemaining,
    getProgressPercent,
  };
}
