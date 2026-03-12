import { useState } from 'react';
import { Flame, Clock, Coins, ChevronRight, CheckCircle } from 'lucide-react';

interface CreateStakeFormProps {
  onSubmit: (habitName: string, amount: number, days: number) => Promise<void>;
  isLoading: boolean;
  maxBalance: number;
}

const HABIT_PRESETS = [
  { label: '🏋️ Workout Daily', value: 'Workout Daily' },
  { label: '📚 Read 30 min', value: 'Read 30 Minutes Daily' },
  { label: '💻 Code Daily', value: 'Code Every Day' },
  { label: '🧘 Meditate', value: 'Meditate Daily' },
  { label: '🚶 10k Steps', value: 'Walk 10,000 Steps' },
  { label: '✍️ Journal', value: 'Write in Journal' },
];

const DURATION_PRESETS = [7, 14, 21, 30];
const AMOUNT_PRESETS = [10, 50, 100, 250];

export default function CreateStakeForm({ onSubmit, isLoading, maxBalance }: CreateStakeFormProps) {
  const [habitName, setHabitName] = useState('');
  const [amount, setAmount] = useState('');
  const [days, setDays] = useState(7);
  const [step, setStep] = useState(1);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    const amountNum = parseFloat(amount);
    if (!habitName.trim()) return setError('Please enter a habit name');
    if (!amountNum || amountNum <= 0) return setError('Please enter a valid amount');
    if (amountNum > maxBalance) return setError('Amount exceeds your balance');

    try {
      await onSubmit(habitName, amountNum, days);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Transaction failed');
    }
  };

  if (success) {
    return (
      <div className="card-glow p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-400" />
        </div>
        <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>Habit Staked! 🔥</h3>
        <p className="text-[#666] text-sm">
          You staked <span className="text-[#F7931A] font-bold">{amount} HABIT</span> on "{habitName}" for {days} days.
          Complete your habit to earn a 10% bonus!
        </p>
      </div>
    );
  }

  return (
    <div className="card-glow p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-[#F7931A]/20 border border-[#F7931A]/30 flex items-center justify-center">
          <Flame className="w-4 h-4 text-[#F7931A]" />
        </div>
        <div>
          <h2 className="font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>Create Habit Stake</h2>
          <p className="text-[10px] text-[#666]">Lock tokens. Build habits. Earn rewards.</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step >= s ? 'bg-[#F7931A] text-black' : 'bg-[#1E1E1E] text-[#666]'
            }`}>{s}</div>
            {s < 3 && <div className={`w-8 h-0.5 mx-1 transition-all ${step > s ? 'bg-[#F7931A]' : 'bg-[#1E1E1E]'}`} />}
          </div>
        ))}
        <span className="text-xs text-[#666] ml-2">
          {step === 1 ? 'Choose Habit' : step === 2 ? 'Set Amount' : 'Confirm'}
        </span>
      </div>

      {/* Step 1: Habit Name */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-[#666] mb-2 block">Habit Name</label>
            <input
              type="text"
              placeholder="e.g. Workout Daily"
              value={habitName}
              onChange={e => setHabitName(e.target.value)}
              className="w-full bg-[#0D0D0D] border border-[#1E1E1E] rounded-xl px-4 py-3 text-sm text-white placeholder-[#444] focus:outline-none focus:border-[#F7931A]/50 transition-colors"
              style={{ fontFamily: 'Inter, sans-serif' }}
            />
          </div>
          <div>
            <label className="text-xs text-[#666] mb-2 block">Or pick a preset</label>
            <div className="grid grid-cols-2 gap-2">
              {HABIT_PRESETS.map(p => (
                <button
                  key={p.value}
                  onClick={() => setHabitName(p.value)}
                  className={`text-left px-3 py-2 rounded-lg text-xs border transition-all ${
                    habitName === p.value
                      ? 'border-[#F7931A]/60 bg-[#F7931A]/10 text-[#F7931A]'
                      : 'border-[#1E1E1E] text-[#888] hover:border-[#333] hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => habitName && setStep(2)}
            disabled={!habitName}
            className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step 2: Amount & Duration */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <label className="text-xs text-[#666] mb-2 block">Stake Amount (HABIT)</label>
            <div className="relative">
              <Coins className="w-4 h-4 text-[#F7931A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                placeholder="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                max={maxBalance}
                className="w-full bg-[#0D0D0D] border border-[#1E1E1E] rounded-xl pl-9 pr-20 py-3 text-sm text-white placeholder-[#444] focus:outline-none focus:border-[#F7931A]/50 transition-colors"
              />
              <button
                onClick={() => setAmount(String(maxBalance))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#F7931A] font-bold hover:text-[#FFB800]"
              >
                MAX
              </button>
            </div>
            <div className="text-[10px] text-[#666] mt-1">Balance: {maxBalance.toLocaleString()} HABIT</div>
            <div className="grid grid-cols-4 gap-2 mt-2">
              {AMOUNT_PRESETS.map(a => (
                <button
                  key={a}
                  onClick={() => setAmount(String(Math.min(a, maxBalance)))}
                  className={`py-1.5 rounded-lg text-xs border transition-all ${
                    amount === String(a) ? 'border-[#F7931A]/60 bg-[#F7931A]/10 text-[#F7931A]' : 'border-[#1E1E1E] text-[#666] hover:border-[#333]'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-[#666] mb-2 block flex items-center gap-2">
              <Clock className="w-3 h-3" /> Duration (Days)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {DURATION_PRESETS.map(d => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`py-2.5 rounded-xl text-sm font-bold border transition-all ${
                    days === d
                      ? 'border-[#F7931A]/60 bg-[#F7931A]/10 text-[#F7931A]'
                      : 'border-[#1E1E1E] text-[#666] hover:border-[#333] hover:text-white'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          {amount && parseFloat(amount) > 0 && (
            <div className="bg-[#F7931A]/5 border border-[#F7931A]/20 rounded-xl p-4">
              <div className="text-xs text-[#666] mb-2">If you complete:</div>
              <div className="text-lg font-bold text-[#F7931A]" style={{ fontFamily: 'Syne, sans-serif' }}>
                +{(parseFloat(amount) * 0.1).toFixed(1)} HABIT reward
              </div>
              <div className="text-xs text-[#666]">10% bonus on your {amount} stake</div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1 py-3 text-sm">Back</button>
            <button
              onClick={() => amount && parseFloat(amount) > 0 && setStep(3)}
              disabled={!amount || parseFloat(amount) <= 0}
              className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-40"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="bg-[#0D0D0D] rounded-xl p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[#666]">Habit</span>
              <span className="text-white font-medium">{habitName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#666]">Stake Amount</span>
              <span className="text-[#F7931A] font-bold">{amount} HABIT</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#666]">Duration</span>
              <span className="text-white">{days} days</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#666]">Reward on completion</span>
              <span className="text-green-400">+{(parseFloat(amount) * 0.1).toFixed(1)} HABIT</span>
            </div>
            <div className="border-t border-[#1E1E1E] pt-3 flex justify-between text-sm">
              <span className="text-[#666]">If you fail</span>
              <span className="text-red-400">Stake lost to pool</span>
            </div>
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="btn-secondary flex-1 py-3 text-sm">Back</button>
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Staking...
                </>
              ) : (
                <>🔒 Stake Now</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
