import { useState } from 'react';
import { CheckCircle, XCircle, Trophy, Clock, Zap, TrendingUp } from 'lucide-react';
import { Stake } from '../hooks/useStaking';

interface StakeCardProps {
  stake: Stake;
  daysRemaining: number;
  progressPercent: number;
  onComplete: () => Promise<void>;
  onClaim: () => Promise<{ hash: string; reward: number }>;
  onFail: () => Promise<void>;
  isLoading: boolean;
}

const STATUS_CONFIG = {
  active: { label: 'Active', className: 'badge-active', icon: '🔥' },
  completed: { label: 'Completed', className: 'badge-completed', icon: '✅' },
  failed: { label: 'Failed', className: 'badge-failed', icon: '❌' },
  claimed: { label: 'Claimed', className: 'badge-claimed', icon: '🏆' },
};

export default function StakeCard({
  stake,
  daysRemaining,
  progressPercent,
  onComplete,
  onClaim,
  onFail,
  isLoading,
}: StakeCardProps) {
  const [error, setError] = useState('');
  const [claimResult, setClaimResult] = useState<{ hash: string; reward: number } | null>(null);

  const statusConfig = STATUS_CONFIG[stake.status];
  const reward = Math.floor(stake.amount * 0.1);

  const handleComplete = async () => {
    setError('');
    try { await onComplete(); } catch (e: any) { setError(e.message); }
  };

  const handleClaim = async () => {
    setError('');
    try {
      const result = await onClaim();
      setClaimResult(result);
    } catch (e: any) { setError(e.message); }
  };

  const handleFail = async () => {
    setError('');
    try { await onFail(); } catch (e: any) { setError(e.message); }
  };

  if (claimResult) {
    return (
      <div className="card-glow p-8 text-center">
        <div className="text-4xl mb-4">🏆</div>
        <h3 className="text-xl font-bold mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>Reward Claimed!</h3>
        <p className="text-[#666] text-sm mb-4">You earned <span className="text-[#F7931A] font-bold">+{claimResult.reward} HABIT</span></p>
        <div className="bg-[#0D0D0D] rounded-lg p-3 font-mono text-xs text-[#666] break-all">
          TX: {claimResult.hash.slice(0, 20)}...
        </div>
      </div>
    );
  }

  return (
    <div className="card-glow p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F7931A]/20 to-[#FFB800]/10 border border-[#F7931A]/20 flex items-center justify-center text-lg">
            {statusConfig.icon}
          </div>
          <div>
            <h3 className="font-bold text-white text-base" style={{ fontFamily: 'Syne, sans-serif' }}>
              {stake.habitName}
            </h3>
            <div className="text-xs text-[#666]">
              Started {stake.startDate.toLocaleDateString()}
            </div>
          </div>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig.className}`}>
          {statusConfig.label}
        </span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-[#0D0D0D] rounded-xl p-3 text-center">
          <Zap className="w-4 h-4 text-[#F7931A] mx-auto mb-1" />
          <div className="text-base font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
            {stake.amount}
          </div>
          <div className="text-[10px] text-[#666]">HABIT Staked</div>
        </div>
        <div className="bg-[#0D0D0D] rounded-xl p-3 text-center">
          <Clock className="w-4 h-4 text-blue-400 mx-auto mb-1" />
          <div className="text-base font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
            {daysRemaining}
          </div>
          <div className="text-[10px] text-[#666]">Days Left</div>
        </div>
        <div className="bg-[#0D0D0D] rounded-xl p-3 text-center">
          <TrendingUp className="w-4 h-4 text-green-400 mx-auto mb-1" />
          <div className="text-base font-bold text-green-400" style={{ fontFamily: 'Syne, sans-serif' }}>
            +{reward}
          </div>
          <div className="text-[10px] text-[#666]">HABIT Reward</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-5">
        <div className="flex justify-between text-xs text-[#666] mb-2">
          <span>Progress</span>
          <span className="text-[#F7931A] font-medium">{progressPercent}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-[#555] mt-1.5">
          <span>Day 1</span>
          <span>Day {stake.durationDays}</span>
        </div>
      </div>

      {/* Deadline */}
      <div className="bg-[#0D0D0D] rounded-lg px-3 py-2 mb-5 flex items-center justify-between">
        <span className="text-xs text-[#666]">Deadline</span>
        <span className="text-xs font-mono text-white">
          {stake.deadlineDate.toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
          })}
        </span>
      </div>

      {error && (
        <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2">
        {stake.status === 'active' && (
          <>
            <button
              onClick={handleComplete}
              disabled={isLoading}
              className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
              Mark Habit Complete
            </button>
            {daysRemaining === 0 && (
              <button
                onClick={handleFail}
                disabled={isLoading}
                className="w-full py-2.5 text-xs rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2"
              >
                <XCircle className="w-3 h-3" />
                Report as Failed (deadline passed)
              </button>
            )}
          </>
        )}

        {stake.status === 'completed' && (
          <button
            onClick={handleClaim}
            disabled={isLoading}
            className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Trophy className="w-4 h-4" />
            )}
            Claim {stake.amount + reward} HABIT (+{reward} bonus)
          </button>
        )}

        {stake.status === 'failed' && (
          <div className="text-center py-3 text-sm text-[#666]">
            Your stake was added to the reward pool.
          </div>
        )}

        {stake.status === 'claimed' && (
          <div className="text-center py-3 text-sm text-[#666]">
            Rewards claimed! Start a new habit to keep going.
          </div>
        )}
      </div>
    </div>
  );
}
