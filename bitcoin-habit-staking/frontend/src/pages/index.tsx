import Head from 'next/head';
import Link from 'next/link';
import Header from '../components/Header';
import { useWallet } from '../hooks/useWallet';
import { Zap, Shield, TrendingUp, Users, ChevronRight, Bitcoin } from 'lucide-react';

const FEATURES = [
  {
    icon: '🔒',
    title: 'Stake Your Commitment',
    desc: 'Lock HABIT tokens on any goal. Skin in the game makes habits stick.',
  },
  {
    icon: '🏆',
    title: 'Earn 10% Reward',
    desc: 'Complete your habit within the deadline and claim your stake plus a bonus.',
  },
  {
    icon: '₿',
    title: 'Bitcoin L1 Security',
    desc: 'Built on OP_NET — real Bitcoin smart contracts, not a sidechain.',
  },
  {
    icon: '🌊',
    title: 'Reward Pool',
    desc: 'Failed stakes fund the reward pool, paying winners their bonuses.',
  },
];

const STATS = [
  { label: 'Total Staked', value: '42,000', unit: 'HABIT' },
  { label: 'Habits Created', value: '1,337', unit: 'total' },
  { label: 'Success Rate', value: '68', unit: '%' },
  { label: 'Reward Pool', value: '8,400', unit: 'HABIT' },
];

export default function Home() {
  const { isConnected, connect, isConnecting } = useWallet();

  return (
    <>
      <Head>
        <title>Bitcoin Habit Staking — Build habits on Bitcoin L1</title>
        <meta name="description" content="Stake tokens on your habits. Complete them and earn rewards. Built on OP_NET." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-[#0A0A0A] bg-grid">
        <Header />

        {/* Hero */}
        <section className="pt-32 pb-20 px-4 relative overflow-hidden">
          {/* Glow orb */}
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[#F7931A]/8 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-4xl mx-auto text-center relative">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#F7931A]/30 bg-[#F7931A]/10 text-[#F7931A] text-xs font-medium mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F7931A] animate-pulse" />
              Built on Bitcoin L1 · OP_NET · Week 3 Hackathon
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black leading-[1.05] mb-6 tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
              Build habits.<br />
              <span className="text-gradient">Stake your word.</span>
            </h1>

            <p className="text-[#888] text-lg max-w-xl mx-auto mb-10 leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
              Lock tokens on your goals. Complete them, earn a reward.
              Fail, and your stake funds the winners. Accountability, on-chain.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {isConnected ? (
                <Link href="/dashboard">
                  <button className="btn-primary px-8 py-4 text-base flex items-center gap-2">
                    Open Dashboard <ChevronRight className="w-5 h-5" />
                  </button>
                </Link>
              ) : (
                <button
                  onClick={connect}
                  disabled={isConnecting}
                  className="btn-primary px-8 py-4 text-base flex items-center gap-2"
                >
                  {isConnecting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>Connect Wallet & Start</>
                  )}
                </button>
              )}
              <a
                href="https://github.com/your-org/bitcoin-habit-staking"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary px-8 py-4 text-base flex items-center gap-2"
              >
                View on GitHub
              </a>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 px-4 border-y border-[#1E1E1E]">
          <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl md:text-3xl font-black text-gradient mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {stat.value}
                  <span className="text-base font-normal text-[#F7931A]/70"> {stat.unit}</span>
                </div>
                <div className="text-xs text-[#666]">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
                How It Works
              </h2>
              <p className="text-[#666] text-sm">Simple. Transparent. On-chain.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { step: '01', title: 'Connect', desc: 'Connect your OP_WALLET to get started.', icon: '🔌' },
                { step: '02', title: 'Stake', desc: 'Set a habit, pick an amount, choose a deadline.', icon: '💰' },
                { step: '03', title: 'Build', desc: 'Complete your habit daily. Mark progress.', icon: '🏋️' },
                { step: '04', title: 'Claim', desc: 'Hit the goal, claim stake + 10% reward.', icon: '🏆' },
              ].map((item, i) => (
                <div key={i} className="relative">
                  <div className="card-glow p-5 text-center h-full">
                    <div className="text-2xl mb-3">{item.icon}</div>
                    <div className="text-[10px] font-mono text-[#F7931A] mb-1">{item.step}</div>
                    <div className="font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>{item.title}</div>
                    <div className="text-xs text-[#666] leading-relaxed">{item.desc}</div>
                  </div>
                  {i < 3 && (
                    <div className="hidden md:block absolute top-1/2 -right-2 w-4 h-0.5 bg-[#F7931A]/30 z-10" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-4 border-t border-[#1E1E1E]">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
                Why Habit Staking Works
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FEATURES.map((f, i) => (
                <div key={i} className="card-glow p-5 flex gap-4">
                  <div className="text-2xl flex-shrink-0">{f.icon}</div>
                  <div>
                    <div className="font-bold text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{f.title}</div>
                    <div className="text-sm text-[#666] leading-relaxed">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4">
          <div className="max-w-xl mx-auto text-center">
            <div className="card-glow p-10">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F7931A] to-[#E8820A] flex items-center justify-center mx-auto mb-5">
                <Bitcoin className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-black mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
                Ready to commit?
              </h2>
              <p className="text-[#666] text-sm mb-6">
                Connect your wallet and stake on your first habit today.
              </p>
              {isConnected ? (
                <Link href="/dashboard">
                  <button className="btn-primary px-8 py-3 text-sm w-full">
                    Go to Dashboard →
                  </button>
                </Link>
              ) : (
                <button onClick={connect} className="btn-primary px-8 py-3 text-sm w-full">
                  Connect Wallet →
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#1E1E1E] py-8 px-4">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#F7931A] flex items-center justify-center">
                <Zap className="w-3 h-3 text-black" fill="black" />
              </div>
              <span className="text-sm font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>Bitcoin Habit Staking</span>
            </div>
            <div className="text-xs text-[#555]">
              Built for #opnetvibecode · Powered by{' '}
              <a href="https://opnet.org" target="_blank" rel="noopener noreferrer" className="text-[#F7931A] hover:underline">OP_NET</a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
