import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface WalletContextType {
  address: string | null;
  balance: number;
  isConnecting: boolean;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  network: 'testnet' | 'mainnet';
}

const WalletContext = createContext<WalletContextType>({
  address: null,
  balance: 0,
  isConnecting: false,
  isConnected: false,
  connect: async () => {},
  disconnect: () => {},
  network: 'testnet',
});

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState(0);
  const [isConnecting, setIsConnecting] = useState(false);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    try {
      // Try real OP_WALLET first
      if (typeof window !== 'undefined' && (window as any).opnet) {
        const opnet = (window as any).opnet;
        const accounts = await opnet.requestAccounts();
        if (accounts && accounts.length > 0) {
          setAddress(accounts[0]);
          // Get balance
          try {
            const bal = await opnet.getBalance(accounts[0]);
            setBalance(parseFloat(bal) || 1000);
          } catch {
            setBalance(1000);
          }
          return;
        }
      }

      // Fallback: simulate wallet for demo/testnet
      await new Promise(r => setTimeout(r, 1200));
      const mockAddress = 'bc1p' + Array.from(
        { length: 38 },
        () => '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 36)]
      ).join('');
      setAddress(mockAddress);
      setBalance(1000); // Start with 1000 HABIT tokens
    } catch (err) {
      console.error('Wallet connect error:', err);
      // Simulate anyway for demo
      const mockAddress = 'bc1p' + Array.from(
        { length: 38 },
        () => '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 36)]
      ).join('');
      setAddress(mockAddress);
      setBalance(1000);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setBalance(0);
  }, []);

  return (
    <WalletContext.Provider value={{
      address,
      balance,
      isConnecting,
      isConnected: !!address,
      connect,
      disconnect,
      network: 'testnet',
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
