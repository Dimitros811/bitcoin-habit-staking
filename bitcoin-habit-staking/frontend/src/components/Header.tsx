import { useState } from 'react';
import { useWallet } from '../hooks/useWallet';
import { Zap, Wifi, WifiOff, ChevronDown } from 'lucide-react';

export default function Header() {
  const { address, balance, isConnecting, isConnected, connect, disconnect, network } = useWallet();
  const [showDropdown, setShowDropdown] = useState(false);

  const shortAddress = address
    ? `${address.slice(0, 8)}...${address.slice(-6)}`
    : null;

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="backdrop-blur-xl bg-black/60 border-b border-[#1E1E1E]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F7931A] to-[#E8820A] flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" fill="white" />
            </div>
            <div>
              <div className="font-display font-700 text-white text-sm leading-tight" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700 }}>
                Bitcoin Habit Staking
              </div>
              <div className="text-[10px] text-[#666] font-mono flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${network === 'testnet' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                {network}
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="/" className="text-sm text-[#999] hover:text-white transition-colors" style={{ fontFamily: 'Inter, sans-serif' }}>Home</a>
            <a href="/dashboard" className="text-sm text-[#999] hover:text-white transition-colors" style={{ fontFamily: 'Inter, sans-serif' }}>Dashboard</a>
            <a href="/leaderboard" className="text-sm text-[#999] hover:text-white transition-colors" style={{ fontFamily: 'Inter, sans-serif' }}>Leaderboard</a>
          </nav>

          {/* Wallet Button */}
          <div className="relative">
            {!isConnected ? (
              <button
                onClick={connect}
                disabled={isConnecting}
                className="btn-primary px-4 py-2 text-sm flex items-center gap-2"
              >
                {isConnecting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-4 h-4" />
                    <span>Connect Wallet</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#2A2A2A] bg-[#141414] hover:border-[#F7931A]/40 transition-all"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#F7931A] to-[#FFB800] flex items-center justify-center">
                  <span className="text-[10px] font-bold text-black">₿</span>
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-mono text-white">{shortAddress}</div>
                  <div className="text-[10px] text-[#F7931A]">{balance.toLocaleString()} HABIT</div>
                </div>
                <ChevronDown className="w-3 h-3 text-[#666]" />
              </button>
            )}

            {/* Dropdown */}
            {showDropdown && isConnected && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[#2A2A2A] bg-[#111] overflow-hidden shadow-2xl">
                <div className="p-3 border-b border-[#1E1E1E]">
                  <div className="text-xs text-[#666] mb-1">Connected Address</div>
                  <div className="text-xs font-mono text-white break-all">{address}</div>
                </div>
                <div className="p-3 border-b border-[#1E1E1E]">
                  <div className="text-xs text-[#666] mb-1">Balance</div>
                  <div className="text-sm font-bold text-[#F7931A]">{balance.toLocaleString()} HABIT</div>
                </div>
                <button
                  onClick={() => { disconnect(); setShowDropdown(false); }}
                  className="w-full p-3 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors"
                >
                  <WifiOff className="w-4 h-4" />
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
