import { useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import CreateStakeForm from '../components/CreateStakeForm';
import StakeCard from '../components/StakeCard';
import { useWallet } from '../hooks/useWallet';
import { useStaking } from '../hooks/useStaking';
import { Wallet, TrendingUp, Users, Zap } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const { isConnected, address, connect, isConnecting } = useWallet();
  const {
    stake,
    isLoading,
    userBalance,
    rewardPool,
    createStake,
    completeHabit,
    claimReward,
    failHabit,
    loadStake,
    getDaysRemaining,
    getProgressPercent,
  } = useStaking();

  useEffect(() => {
    if (isConnected) loadStake();
  }, [isConnected, address]);

  const canCreateNewStake = !stake || stake.status === 'claimed' || stake.status === 'failed';

  if (!isConnected) {
    return (
      <>
        <Head><title>Dashboard — Bitcoin Habit Staking</title></Head>
        <div className="min-h-screen bg-[#0A0A0A] bg-grid">
          <Header />
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="card-glow p-10 text-center max-w-sm w-full">
              <div className="w-16 h-16 rounded-2xl bg-[#F7931A]/10 border border-[#F7931A]/20 flex items-center justify-center mx-auto mb-5">
                <Wallet className="w-8 h-8 text-[#F7931A]" />
              </div>
              <h2 className="text-xl font-black mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
                Connect Your Wallet
              </h2>
              <p className="text-[#666] text-sm mb-6">
                Connect your OP_WALLET to view your dashboard and manage habit stakes.
              </p>
              <button
                onClick={connect}
                disabled={isConnecting}
                className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
              >
                {isConnecting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Connecting...
                  </>
                ) : 'Connect Wallet'}
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head><title>Dashboard — Bitcoin Habit Staking</title></Head>
      <div className="min-h-screen bg-[#0A0A0A] bg-grid">
        <Header />

        <main className="max-w-5xl mx-auto px-4 pt-24 pb-16">
          {/* Page header */}
          <div className="mb-8">
            <h1 className="text-3xl font-black mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
              Dashboard
            </h1>
            <p className="text-[#666] text-sm font-mono">
              {address?.slice(0, 12)}...{address?.slice(-8)}
            </p>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {[
              {
                icon: <Zap className="w-4 h-4 text-[#F7931A]" />,
                label: 'HABIT Balance',
                value: userBalance.toLocaleString(),
                sub: 'tokens',
              },
              {
                icon: <TrendingUp className="w-4 h-4 text-green-400" />,
                label: 'Active Stake',
                value: stake?.status === 'active' ? stake.amount.toLocaleString() : '0',
                sub: 'staked',
              },
              {
                icon: <Users className="w-4 h-4 text-blue-400" />,
                label: 'Reward Pool',
                value: rewardPool.toLocaleString(),
                sub: 'HABIT',
              },
              {
                icon: <span className="text-sm">🏆</span>,
                label: 'Status',
                value: stake ? stake.status.charAt(0).toUpperCase() + stake.status.slice(1) : 'None',
                sub: 'current',
              },
            ].map((stat, i) => (
              <div key={i} className="card-glow p-4">
                <div className="flex items-center gap-2 mb-2">
                  {stat.icon}
                  <span className="text-xs text-[#666]">{stat.label}</span>
                </div>
                <div className="text-lg font-black text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {stat.value}
                </div>
                <div className="text-[10px] text-[#555]">{stat.sub}</div>
              </div>
            ))}
          </div>

          {/* Main content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Active stake or create form */}
            <div>
              {stake && !canCreateNewStake ? (
                <StakeCard
                  stake={stake}
                  daysRemaining={getDaysRemaining()}
                  progressPercent={getProgressPercent()}
                  onComplete={completeHabit}
                  onClaim={claimReward}
                  onFail={failHabit}
                  isLoading={isLoading}
                />
              ) : (
                <CreateStakeForm
                  onSubmit={createStake}
                  isLoading={isLoading}
                  maxBalance={userBalance}
                />
              )}
            </div>

            {/* Right: Info panel */}
            <div className="space-y-4">
              {/* How rewards work */}
              <div className="card-glow p-5">
                <h3 className="font-bold text-white mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
                  How Staking Works
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      emoji: '🔒',
                      title: 'createStake()',
                      desc: 'Locks your HABIT tokens in the contract for the duration you choose.',
                    },
                    {
                      emoji: '✅',
                      title: 'completeHabit()',
                      desc: 'You mark your habit as done. This unlocks the claim function.',
                    },
                    {
                      emoji: '🏆',
                      title: 'claimReward()',
                      desc: 'Returns your stake + 10% bonus from the reward pool.',
                    },
                    {
                      emoji: '💀',
                      title: 'failHabit()',
                      desc: 'If deadline passes without completion, stake goes to the pool.',
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-3 pb-3 border-b border-[#1E1E1E] last:border-0 last:pb-0">
                      <span className="text-lg flex-shrink-0">{item.emoji}</span>
                      <div>
                        <div className="text-xs font-mono text-[#F7931A] mb-0.5">{item.title}</div>
                        <div className="text-xs text-[#666] leading-relaxed">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Testnet info */}
              <div className="card-glow p-5 border-yellow-500/20">
                <div className="flex gap-3">
                  <span className="text-xl">⚡</span>
                  <div>
                    <div className="font-bold text-yellow-400 text-sm mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                      Testnet Mode
                    </div>
                    <div className="text-xs text-[#666] leading-relaxed">
                      Running on OP_NET testnet. You start with 1,000 HABIT tokens automatically.
                      No real BTC required to test.
                    </div>
                    <div className="mt-2">
                      <a
                        href="https://optools.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#F7931A] hover:underline"
                      >
                        Get testnet tokens → OPTools
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contract info */}
              <div className="card-glow p-5">
                <h3 className="font-bold text-white text-sm mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
                  Contract Info
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#666]">Network</span>
                    <span className="font-mono text-yellow-400">OP_NET Testnet</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666]">Token</span>
                    <span className="font-mono text-white">HABIT (OP-20)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666]">Reward</span>
                    <span className="font-mono text-green-400">10% on completion</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666]">Contract</span>
                    <a
                      href="https://github.com/your-org/bitcoin-habit-staking"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[#F7931A] hover:underline"
                    >
                      View on GitHub
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
