import Head from 'next/head';
import Header from '../components/Header';
import { Trophy, TrendingUp, Zap } from 'lucide-react';

// Mock leaderboard data
const LEADERBOARD = [
  { rank: 1, address: 'bc1p4x8...abc', habit: 'Workout Daily', stake: 500, status: 'claimed', days: 30 },
  { rank: 2, address: 'bc1pqr7...xyz', habit: 'Code Every Day', stake: 250, status: 'active', days: 21 },
  { rank: 3, address: 'bc1pm3n...def', habit: 'Read 30 Minutes', stake: 200, status: 'claimed', days: 14 },
  { rank: 4, address: 'bc1p9k2...ghi', habit: 'Meditate Daily', stake: 150, status: 'active', days: 7 },
  { rank: 5, address: 'bc1p8j1...jkl', habit: 'Walk 10,000 Steps', stake: 100, status: 'completed', days: 14 },
  { rank: 6, address: 'bc1p7h5...mno', habit: 'Write in Journal', stake: 75, status: 'active', days: 7 },
  { rank: 7, address: 'bc1p6g4...pqr', habit: 'Cold Shower', stake: 50, status: 'failed', days: 21 },
];

const STATUS_BADGE: Record<string, string> = {
  active: 'badge-active',
  completed: 'badge-completed',
  claimed: 'badge-claimed',
  failed: 'badge-failed',
};

const RANK_COLORS = ['text-yellow-400', 'text-[#C0C0C0]', 'text-amber-600'];

export default function Leaderboard() {
  return (
    <>
      <Head><title>Leaderboard — Bitcoin Habit Staking</title></Head>
      <div className="min-h-screen bg-[#0A0A0A] bg-grid">
        <Header />
        <main className="max-w-3xl mx-auto px-4 pt-24 pb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#F7931A]/20 border border-[#F7931A]/30 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-[#F7931A]" />
            </div>
            <div>
              <h1 className="text-2xl font-black" style={{ fontFamily: 'Syne, sans-serif' }}>Leaderboard</h1>
              <p className="text-xs text-[#666]">Top habit stakers on OP_NET</p>
            </div>
          </div>

          {/* Top 3 podium */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            {LEADERBOARD.slice(0, 3).map((item) => (
              <div key={item.rank} className={`card-glow p-4 text-center ${item.rank === 1 ? 'border-yellow-500/30' : ''}`}>
                <div className={`text-2xl font-black mb-1 ${RANK_COLORS[item.rank - 1]}`} style={{ fontFamily: 'Syne, sans-serif' }}>
                  #{item.rank}
                </div>
                <div className="text-[10px] font-mono text-[#666] mb-2">{item.address}</div>
                <div className="text-xs text-white font-medium mb-1">{item.habit}</div>
                <div className="text-[#F7931A] font-bold text-sm">{item.stake} HABIT</div>
              </div>
            ))}
          </div>

          {/* Full table */}
          <div className="card-glow overflow-hidden">
            <div className="grid grid-cols-[40px_1fr_auto_auto_auto] gap-4 px-4 py-3 border-b border-[#1E1E1E] text-[10px] text-[#555] uppercase tracking-wider">
              <div>#</div>
              <div>Staker</div>
              <div className="text-right">Stake</div>
              <div className="text-right hidden sm:block">Days</div>
              <div className="text-right">Status</div>
            </div>
            {LEADERBOARD.map((item, i) => (
              <div
                key={item.rank}
                className={`grid grid-cols-[40px_1fr_auto_auto_auto] gap-4 px-4 py-3.5 items-center border-b border-[#1A1A1A] last:border-0 hover:bg-white/[0.02] transition-colors`}
              >
                <div className={`text-sm font-bold ${RANK_COLORS[i] || 'text-[#666]'}`}>
                  {item.rank <= 3 ? ['🥇','🥈','🥉'][item.rank - 1] : item.rank}
                </div>
                <div>
                  <div className="text-xs font-mono text-white">{item.address}</div>
                  <div className="text-[10px] text-[#666]">{item.habit}</div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-[#F7931A]">{item.stake}</span>
                  <span className="text-[10px] text-[#666] ml-1">HABIT</span>
                </div>
                <div className="text-right hidden sm:block text-xs text-[#666]">{item.days}d</div>
                <div className="text-right">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS_BADGE[item.status]}`}>
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center text-xs text-[#555] mt-6">
            Leaderboard updates every Bitcoin block (~10 minutes)
          </div>
        </main>
      </div>
    </>
  );
}
