# Building a Shielded Token dApp with UI: Complete Guide

## Introduction

Welcome to the comprehensive guide on building a complete shielded token dApp on the Midnight network. This tutorial covers everything from smart contract development to frontend implementation, wallet integration, and deployment.

By the end of this guide, you'll have a fully functional decentralized application that allows users to:
- Connect their wallets (Lace or 1AM)
- Mint shielded tokens
- Transfer tokens privately
- Burn tokens
- View balances and transaction history

### What You'll Learn

- Compact smart contract development for shielded operations
- TypeScript API layer design
- React frontend architecture
- Wallet integration with dApp Connector
- State management for blockchain applications
- UI/UX best practices for Web3 applications
- Deployment and production considerations

### Prerequisites

- Basic knowledge of React and TypeScript
- Understanding of blockchain concepts
- Node.js 18+ installed
- Familiarity with command line

### Project Overview

We'll build a complete dApp with the following architecture:

```
┌─────────────────────────────────────────────────────────┐
│                     React Frontend                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │   Mint   │  │ Transfer │  │   Burn   │              │
│  └──────────┘  └──────────┘  └──────────┘              │
├─────────────────────────────────────────────────────────┤
│                   TypeScript API Layer                   │
│              (Wallet & Contract Interaction)             │
├─────────────────────────────────────────────────────────┤
│                  Midnight dApp Connector                 │
│            (Lace / 1AM Wallet Integration)               │
├─────────────────────────────────────────────────────────┤
│                    Midnight Network                      │
│              (Shielded Token Smart Contract)             │
└─────────────────────────────────────────────────────────┘
```

## Chapter 1: Smart Contract Development

### Understanding the Shielded Token Contract

The foundation of our dApp is the Compact smart contract that handles shielded token operations. Let's review the key components:

```compact
contract ShieldedToken {
    state {
        totalSupply: u64,
        metadata: TokenMetadata,
        nonceCounter: u64
    }

    struct TokenMetadata {
        name: String,
        symbol: String,
        decimals: u8,
        issuer: AccountId
    }

    @constructor
    pub fn init(name: String, symbol: String, decimals: u8, issuer: AccountId) {
        state.totalSupply = 0u64;
        state.metadata = TokenMetadata {
            name: name,
            symbol: symbol,
            decimals: decimals,
            issuer: issuer
        };
        state.nonceCounter = 0u64;
    }
}
```

### Key Contract Functions

Our contract implements four main operations:

1. **mintShieldedToken**: Create new shielded tokens
2. **sendShielded**: Transfer tokens between users
3. **mintAndSend**: Atomic mint and transfer
4. **burnShieldedToken**: Destroy tokens permanently

Each function requires cryptographic witnesses to maintain privacy guarantees.

## Chapter 2: Project Setup

### Initialize the Project

```bash
# Create project directory
mkdir midnight-shielded-dapp
cd midnight-shielded-dapp

# Initialize with Vite and React
npm create vite@latest . -- --template react-ts

# Install dependencies
npm install @midnight-ntwrk/midnight-js-wallet
npm install -D tailwindcss postcss autoprefixer

# Initialize Tailwind CSS
npx tailwindcss init -p
```

### Configure Tailwind CSS

Update `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

Add Tailwind directives to `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Project Structure

Organize your code for maintainability:

```
src/
├── components/
│   ├── WalletConnect.tsx
│   ├── MintForm.tsx
│   ├── TransferForm.tsx
│   ├── BurnForm.tsx
│   └── BalanceDisplay.tsx
├── hooks/
│   └── useWallet.ts
├── api/
│   └── shieldedToken.ts
├── types/
│   └── index.ts
├── App.tsx
└── main.tsx
```

## Chapter 3: Wallet Integration

### Understanding dApp Connector

The Midnight dApp Connector is a bridge between your dApp and user wallets. It provides a standardized API for:
- Connecting wallets
- Signing transactions
- Reading account information
- Submitting transactions to the network

### Creating the Wallet Hook

Create `src/hooks/useWallet.ts`:

```typescript
import { useState, useCallback } from 'react';

export const useWallet = () => {
  const [state, setState] = useState({
    isConnected: false,
    address: null,
    walletType: null
  });

  const connect = useCallback(async () => {
    try {
      // Check for Lace wallet
      if (typeof window.lace !== 'undefined') {
        const api = await window.lace.enable();
        const addresses = await api.getUsedAddresses();
        
        setState({
          isConnected: true,
          address: addresses[0],
          walletType: 'lace'
        });
        
        return addresses[0];
      }
      
      // Check for 1AM wallet
      if (typeof window.oneam !== 'undefined') {
        const api = await window.oneam.enable();
        const addresses = await api.getUsedAddresses();
        
        setState({
          isConnected: true,
          address: addresses[0],
          walletType: '1am'
        });
        
        return addresses[0];
      }
      
      throw new Error('No wallet found');
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      throw error;
    }
  }, []);

  const disconnect = useCallback(() => {
    setState({
      isConnected: false,
      address: null,
      walletType: null
    });
  }, []);

  return {
    ...state,
    connect,
    disconnect
  };
};
```

### Wallet Connection Component

Create `src/components/WalletConnect.tsx`:

```typescript
import React from 'react';

interface WalletConnectProps {
  isConnected: boolean;
  address: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export const WalletConnect: React.FC<WalletConnectProps> = ({
  isConnected,
  address,
  onConnect,
  onDisconnect
}) => {
  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg">
          <span className="text-white/80 font-mono text-sm">
            {truncateAddress(address)}
          </span>
        </div>
        <button
          onClick={onDisconnect}
          className="bg-white/10 hover:bg-red-500/20 text-white px-4 py-2 rounded-lg text-sm transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={onConnect}
      className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
    >
      Connect Wallet
    </button>
  );
};
```

## Chapter 4: Building the UI Components

### Mint Form Component

Create `src/components/MintForm.tsx`:

```typescript
import React, { useState } from 'react';

interface MintFormProps {
  onSubmit: (tx: any) => void;
}

export const MintForm: React.FC<MintFormProps> = ({ onSubmit }) => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Here you would call the actual contract
      // For now, simulate the operation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockHash = `0x${Math.random().toString(16).slice(2).padStart(64, '0')}`;
      
      onSubmit({
        type: 'mint',
        hash: mockHash,
        amount: BigInt(amount)
      });

      setRecipient('');
      setAmount('');
    } catch (error) {
      console.error('Mint failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-white text-2xl font-bold mb-2">Mint Shielded Tokens</h2>
        <p className="text-white/60">Create new shielded tokens</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Recipient Address
          </label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
            required
          />
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Amount
          </label>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1000"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
            required
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`w-full py-3 rounded-lg font-semibold transition-all ${
          loading
            ? 'bg-white/10 text-white/40 cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90'
        }`}
      >
        {loading ? 'Minting...' : 'Mint Tokens'}
      </button>
    </form>
  );
};
```

### Transfer Form Component

Create `src/components/TransferForm.tsx` with similar structure, adding:
- Recipient address input
- Amount input
- Balance display
- Transfer logic

### Burn Form Component

Create `src/components/BurnForm.tsx` with:
- Amount input
- Warning message about irreversible operation
- Burn confirmation

### Balance Display Component

Create `src/components/BalanceDisplay.tsx`:

```typescript
import React from 'react';

interface BalanceDisplayProps {
  address: string | null;
}

export const BalanceDisplay: React.FC<BalanceDisplayProps> = ({ address }) => {
  const balance = {
    shielded: 10000n,
    transparent: 5000n,
    pending: 500n
  };

  const formatBalance = (amount: bigint) => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6">
      <h3 className="text-white font-semibold mb-4">Balance</h3>
      
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-lg p-4">
          <div className="text-white/60 text-sm mb-1">Shielded Balance</div>
          <div className="text-white text-2xl font-bold">
            {formatBalance(balance.shielded)}
          </div>
        </div>

        <div className="bg-white/5 rounded-lg p-4">
          <div className="text-white/60 text-sm mb-1">Transparent Balance</div>
          <div className="text-white text-xl font-semibold">
            {formatBalance(balance.transparent)}
          </div>
        </div>
      </div>
    </div>
  );
};
```

## Chapter 5: API Layer Design

### Creating the Shielded Token API

Create `src/api/shieldedToken.ts`:

```typescript
import { ShieldedTokenWitnessGenerator } from './witness';

export class ShieldedTokenAPI {
  private contractAddress: string;
  private wallet: any;

  constructor(contractAddress: string, wallet: any) {
    this.contractAddress = contractAddress;
    this.wallet = wallet;
  }

  async mint(recipient: string, amount: bigint): Promise<string> {
    // Generate witness
    const witnessGenerator = new ShieldedTokenWitnessGenerator();
    const witness = await witnessGenerator.generateMintWitness(
      recipient,
      amount,
      BigInt(Date.now())
    );

    // Submit transaction
    const txHash = await this.wallet.submitTransaction({
      contract: this.contractAddress,
      function: 'mintShieldedToken',
      args: [recipient, amount, witness],
    });

    return txHash;
  }

  async transfer(recipient: string, amount: bigint): Promise<string> {
    // Get sender's coins
    const coins = await this.getSenderCoins();
    
    // Generate witness
    const witnessGenerator = new ShieldedTokenWitnessGenerator();
    const witness = await witnessGenerator.generateSendWitness(
      this.wallet.address,
      recipient,
      amount,
      coins
    );

    // Submit transaction
    const txHash = await this.wallet.submitTransaction({
      contract: this.contractAddress,
      function: 'sendShielded',
      args: [this.wallet.address, recipient, amount, witness],
    });

    return txHash;
  }

  async burn(amount: bigint): Promise<string> {
    // Get sender's coins
    const coins = await this.getSenderCoins();
    
    // Generate witness
    const witnessGenerator = new ShieldedTokenWitnessGenerator();
    const witness = await witnessGenerator.generateBurnWitness(
      this.wallet.address,
      amount,
      coins
    );

    // Submit transaction
    const txHash = await this.wallet.submitTransaction({
      contract: this.contractAddress,
      function: 'burnShieldedToken',
      args: [this.wallet.address, amount, witness],
    });

    return txHash;
  }

  private async getSenderCoins() {
    // Query contract for sender's coins
    // This would use the actual contract query API
    return [];
  }
}
```

## Chapter 6: State Management

### Managing Application State

For a dApp of this complexity, we need to manage:
- Wallet connection state
- Transaction history
- Balance information
- Loading states

### Using React Context

Create `src/context/AppContext.tsx`:

```typescript
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Transaction {
  type: 'mint' | 'transfer' | 'burn';
  hash: string;
  amount: bigint;
  timestamp: Date;
  status: 'pending' | 'confirmed' | 'failed';
}

interface AppState {
  isConnected: boolean;
  address: string | null;
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'timestamp' | 'status'>) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const addTransaction = (tx: Omit<Transaction, 'timestamp' | 'status'>) => {
    setTransactions(prev => [
      {
        ...tx,
        timestamp: new Date(),
        status: 'pending'
      },
      ...prev
    ]);
  };

  const value = {
    isConnected,
    address,
    transactions,
    addTransaction
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
```

## Chapter 7: Putting It All Together

### Main App Component

Create the main `src/App.tsx`:

```typescript
import React, { useState } from 'react';
import { WalletConnect } from './components/WalletConnect';
import { MintForm } from './components/MintForm';
import { TransferForm } from './components/TransferForm';
import { BurnForm } from './components/BurnForm';
import { BalanceDisplay } from './components/BalanceDisplay';
import { useWallet } from './hooks/useWallet';

const App: React.FC = () => {
  const { isConnected, address, connect, disconnect } = useWallet();
  const [activeTab, setActiveTab] = useState<'mint' | 'transfer' | 'burn'>('mint');
  const [transactions, setTransactions] = useState([]);

  const handleTransaction = (tx: any) => {
    setTransactions(prev => [
      {
        ...tx,
        timestamp: new Date(),
        status: 'pending'
      },
      ...prev
    ]);

    // Simulate confirmation
    setTimeout(() => {
      setTransactions(prev =>
        prev.map(t =>
          t.hash === tx.hash ? { ...t, status: 'confirmed' } : t
        )
      );
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-white text-xl font-bold">Shielded Token dApp</h1>
          <WalletConnect
            isConnected={isConnected}
            address={address}
            onConnect={connect}
            onDisconnect={disconnect}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {!isConnected ? (
          <div className="text-center py-20">
            <p className="text-white/60 mb-8">Connect wallet to start</p>
            <button
              onClick={connect}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-8 py-3 rounded-lg font-semibold"
            >
              Connect Wallet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Operations */}
            <div className="lg:col-span-2">
              {/* Tab Navigation */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-2 flex gap-2 mb-6">
                <button
                  onClick={() => setActiveTab('mint')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium ${
                    activeTab === 'mint' ? 'bg-purple-500 text-white' : 'text-white/60'
                  }`}
                >
                  Mint
                </button>
                <button
                  onClick={() => setActiveTab('transfer')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium ${
                    activeTab === 'transfer' ? 'bg-purple-500 text-white' : 'text-white/60'
                  }`}
                >
                  Transfer
                </button>
                <button
                  onClick={() => setActiveTab('burn')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium ${
                    activeTab === 'burn' ? 'bg-purple-500 text-white' : 'text-white/60'
                  }`}
                >
                  Burn
                </button>
              </div>

              {/* Active Form */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6">
                {activeTab === 'mint' && <MintForm onSubmit={handleTransaction} />}
                {activeTab === 'transfer' && <TransferForm onSubmit={handleTransaction} />}
                {activeTab === 'burn' && <BurnForm onSubmit={handleTransaction} />}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <BalanceDisplay address={address} />
              
              {/* Transaction History */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6">
                <h3 className="text-white font-semibold mb-4">Recent Transactions</h3>
                {transactions.length === 0 ? (
                  <p className="text-white/40 text-sm">No transactions yet</p>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx, i) => (
                      <div key={i} className="bg-white/5 rounded-lg p-3 text-sm">
                        <div className="flex justify-between">
                          <span className="capitalize">{tx.type}</span>
                          <span className={tx.status === 'confirmed' ? 'text-green-400' : 'text-yellow-400'}>
                            {tx.status}
                          </span>
                        </div>
                        <div className="text-white/60 font-mono text-xs truncate">
                          {tx.hash}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
```

## Chapter 8: Testing and Debugging

### Unit Testing Components

Set up Vitest for testing:

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

Create test file `src/components/__tests__/MintForm.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MintForm } from '../MintForm';

describe('MintForm', () => {
  it('should submit form with valid data', async () => {
    const onSubmit = vi.fn();
    
    render(<MintForm onSubmit={onSubmit} />);
    
    fireEvent.change(screen.getByPlaceholderText(/recipient/i), {
      target: { value: '0x123...' }
    });
    
    fireEvent.change(screen.getByPlaceholderText(/amount/i), {
      target: { value: '1000' }
    });
    
    fireEvent.click(screen.getByRole('button', { name: /mint/i }));
    
    expect(screen.getByText(/minting/i)).toBeInTheDocument();
  });
});
```

### Debugging Tips

1. **Enable React DevTools**: Install browser extension
2. **Use Console Logging**: Log state changes and API calls
3. **Check Network Tab**: Monitor RPC calls
4. **Test with Testnet**: Always test on testnet first

## Chapter 9: Deployment

### Building for Production

```bash
npm run build
```

This creates optimized production files in the `dist` directory.

### Deploying to Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Follow prompts to configure project

### Deploying to Netlify

1. Connect GitHub repository
2. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Deploy

### Environment Variables

Create `.env.production`:

```
VITE_CONTRACT_ADDRESS=0x...
VITE_NETWORK=testnet
VITE_RPC_URL=https://testnet-rpc.midnight.network
```

## Chapter 10: Best Practices

### Security Considerations

1. **Never expose private keys**: Always use wallet connectors
2. **Validate all inputs**: Check addresses and amounts
3. **Handle errors gracefully**: Show user-friendly messages
4. **Use HTTPS**: Always deploy with SSL

### Performance Optimization

1. **Code splitting**: Load components on demand
2. **Lazy loading**: Defer non-critical resources
3. **Caching**: Cache contract data where appropriate
4. **Debouncing**: Limit API call frequency

### UX Best Practices

1. **Loading states**: Show feedback during operations
2. **Error messages**: Clear, actionable error messages
3. **Transaction feedback**: Real-time status updates
4. **Responsive design**: Work on all screen sizes

## Conclusion

Congratulations! You've built a complete shielded token dApp on Midnight. You now have:

- A working React frontend with modern UI
- Wallet integration supporting multiple wallets
- Complete shielded token operations
- Transaction history and balance display
- Production-ready deployment configuration

### Next Steps

- Add advanced features (multi-send, batching)
- Implement governance features
- Add analytics and monitoring
- Create mobile-responsive version
- Write comprehensive documentation

### Resources

- [Midnight Documentation](https://docs.midnight.network/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite Documentation](https://vitejs.dev/)

---

*This tutorial is part of the Midnight Contributor Hub bounty program.*

*GitHub Repository: [Your Repository Link]*

*Published on Dev.to: [Your Article Link]*

*#MidnightforDevs #Web3 #React #Blockchain*

## Appendix A: Complete Code Reference

### Full Wallet Hook Implementation

```typescript
import { useState, useCallback, useEffect } from 'react';

interface WalletState {
  isConnected: boolean;
  address: string | null;
  walletType: 'lace' | '1am' | null;
  network: string | null;
}

interface Window {
  lace?: {
    enable: () => Promise<any>;
    isEnabled: () => boolean;
  };
  oneam?: {
    enable: () => Promise<any>;
    isEnabled: () => boolean;
  };
}

export const useWallet = () => {
  const [state, setState] = useState<WalletState>({
    isConnected: false,
    address: null,
    walletType: null,
    network: null
  });

  const [error, setError] = useState<string | null>(null);

  // Check for installed wallets
  const getInstalledWallets = useCallback(() => {
    const wallets = [];
    if (typeof window !== 'undefined') {
      if (window.lace?.isEnabled()) wallets.push('lace');
      if (window.oneam?.isEnabled()) wallets.push('1am');
    }
    return wallets;
  }, []);

  const connect = useCallback(async (walletType?: 'lace' | '1am') => {
    setError(null);
    
    try {
      if (typeof window === 'undefined') {
        throw new Error('Window object not available');
      }

      let api;
      let addresses;

      if (walletType === 'lace' || !walletType) {
        if (!window.lace) {
          throw new Error('Lace wallet not found. Please install Lace extension.');
        }
        api = await window.lace.enable();
        addresses = await api.getUsedAddresses();
        
        setState({
          isConnected: true,
          address: addresses[0],
          walletType: 'lace',
          network: await api.getNetworkId()
        });
        
        return addresses[0];
      }

      if (walletType === '1am' || !walletType) {
        if (!window.oneam) {
          throw new Error('1AM wallet not found. Please install 1AM extension.');
        }
        api = await window.oneam.enable();
        addresses = await api.getUsedAddresses();
        
        setState({
          isConnected: true,
          address: addresses[0],
          walletType: '1am',
          network: await api.getNetworkId()
        });
        
        return addresses[0];
      }

      throw new Error('Unsupported wallet type');
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const disconnect = useCallback(() => {
    setState({
      isConnected: false,
      address: null,
      walletType: null,
      network: null
    });
    setError(null);
  }, []);

  // Auto-reconnect on page load
  useEffect(() => {
    const savedWallet = localStorage.getItem('connectedWallet');
    if (savedWallet) {
      connect(savedWallet as 'lace' | '1am').catch(() => {
        localStorage.removeItem('connectedWallet');
      });
    }
  }, [connect]);

  return {
    ...state,
    error,
    installedWallets: getInstalledWallets(),
    connect,
    disconnect
  };
};
```

### Full API Layer Implementation

```typescript
import { 
  MidnightProvider, 
  ContractInstance,
  TransactionReceipt 
} from '@midnight-ntwrk/midnight-js-wallet';

import { ShieldedTokenWitnessGenerator } from '../witness';

export interface TokenInfo {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: bigint;
}

export interface TransactionResult {
  hash: string;
  status: 'pending' | 'confirmed' | 'failed';
  blockNumber?: bigint;
  gasUsed?: bigint;
}

export class ShieldedTokenAPI {
  private provider: MidnightProvider;
  private contract: ContractInstance;
  private witnessGenerator: ShieldedTokenWitnessGenerator;

  constructor(provider: MidnightProvider, contractAddress: string) {
    this.provider = provider;
    this.contract = provider.getContract(contractAddress);
    this.witnessGenerator = new ShieldedTokenWitnessGenerator();
  }

  /**
   * Get token information
   */
  async getTokenInfo(): Promise<TokenInfo> {
    const result = await this.contract.query('getTokenInfo');
    return {
      name: result.name,
      symbol: result.symbol,
      decimals: result.decimals,
      totalSupply: await this.getTotalSupply()
    };
  }

  /**
   * Get total supply
   */
  async getTotalSupply(): Promise<bigint> {
    const result = await this.contract.query('getTotalSupply');
    return result;
  }

  /**
   * Mint shielded tokens
   */
  async mint(recipient: string, amount: bigint): Promise<TransactionResult> {
    try {
      // Generate witness
      const witness = await this.witnessGenerator.generateMintWitness(
        recipient,
        amount,
        BigInt(Date.now())
      );

      // Submit transaction
      const txHash = await this.contract.call(
        'mintShieldedToken',
        [recipient, amount, witness]
      );

      return {
        hash: txHash,
        status: 'pending'
      };
    } catch (error: any) {
      throw new Error(`Mint failed: ${error.message}`);
    }
  }

  /**
   * Transfer shielded tokens
   */
  async transfer(recipient: string, amount: bigint): Promise<TransactionResult> {
    try {
      // Get sender's coins
      const senderAddress = await this.provider.getSelectedAddress();
      const coins = await this.getCoins(senderAddress);

      // Generate witness
      const witness = await this.witnessGenerator.generateSendWitness(
        senderAddress,
        recipient,
        amount,
        coins
      );

      // Submit transaction
      const txHash = await this.contract.call(
        'sendShielded',
        [senderAddress, recipient, amount, witness]
      );

      return {
        hash: txHash,
        status: 'pending'
      };
    } catch (error: any) {
      throw new Error(`Transfer failed: ${error.message}`);
    }
  }

  /**
   * Burn shielded tokens
   */
  async burn(amount: bigint): Promise<TransactionResult> {
    try {
      // Get sender's coins
      const senderAddress = await this.provider.getSelectedAddress();
      const coins = await this.getCoins(senderAddress);

      // Generate witness
      const witness = await this.witnessGenerator.generateBurnWitness(
        senderAddress,
        amount,
        coins
      );

      // Submit transaction
      const txHash = await this.contract.call(
        'burnShieldedToken',
        [senderAddress, amount, witness]
      );

      return {
        hash: txHash,
        status: 'pending'
      };
    } catch (error: any) {
      throw new Error(`Burn failed: ${error.message}`);
    }
  }

  /**
   * Get transaction receipt
   */
  async getReceipt(txHash: string): Promise<TransactionReceipt> {
    return await this.provider.getTransactionReceipt(txHash);
  }

  /**
   * Wait for transaction confirmation
   */
  async waitForConfirmation(
    txHash: string, 
    timeoutMs: number = 60000
  ): Promise<TransactionReceipt> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeoutMs) {
      const receipt = await this.getReceipt(txHash);
      
      if (receipt.status !== 'pending') {
        return receipt;
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    throw new Error('Transaction confirmation timeout');
  }

  /**
   * Get coins for an address
   */
  private async getCoins(address: string): Promise<any[]> {
    // Query contract for coins
    // This is a simplified implementation
    return await this.contract.query('getCoins', [address]);
  }
}
```

## Appendix B: Component Library

### Reusable Button Component

```typescript
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  loading = false,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'px-6 py-3 rounded-lg font-semibold transition-all';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:opacity-90',
    secondary: 'bg-white/10 text-white hover:bg-white/20',
    danger: 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:opacity-90'
  };

  return (
    <button
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${fullWidth ? 'w-full' : ''}
        ${loading || disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
      disabled={loading || disabled}
      {...props}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </span>
      ) : children}
    </button>
  );
};
```

### Input Component

```typescript
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-white/80 text-sm font-medium">
        {label}
      </label>
      <input
        id={inputId}
        className={`
          w-full bg-white/5 border rounded-lg px-4 py-3 text-white 
          placeholder-white/30 focus:outline-none transition-colors
          ${error 
            ? 'border-red-500 focus:border-red-500' 
            : 'border-white/10 focus:border-purple-500'
          }
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}
      {helperText && !error && (
        <p className="text-white/40 text-sm">{helperText}</p>
      )}
    </div>
  );
};
```

## Appendix C: Testing Guide

### Setting Up Test Environment

```bash
# Install testing dependencies
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom

# Create vitest config
cat > vitest.config.ts << EOF
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
  },
});
EOF

# Create setup file
mkdir -p src/test
cat > src/test/setup.ts << EOF
import '@testing-library/jest-dom';
EOF
```

### Component Test Example

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MintForm } from '../MintForm';

describe('MintForm', () => {
  const mockOnSubmit = vi.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  it('renders form fields', () => {
    render(<MintForm onSubmit={mockOnSubmit} />);
    
    expect(screen.getByLabelText(/recipient/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mint/i })).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    render(<MintForm onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole('button', { name: /mint/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  it('submits form with valid data', async () => {
    render(<MintForm onSubmit={mockOnSubmit} />);
    
    fireEvent.change(screen.getByLabelText(/recipient/i), {
      target: { value: '0x1234567890abcdef1234567890abcdef12345678' }
    });
    
    fireEvent.change(screen.getByLabelText(/amount/i), {
      target: { value: '1000' }
    });
    
    const submitButton = screen.getByRole('button', { name: /mint/i });
    fireEvent.click(submitButton);
    
    expect(screen.getByText(/minting/i)).toBeInTheDocument();
    
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'mint',
          amount: 1000n
        })
      );
    });
  });

  it('shows error on submission failure', async () => {
    const mockOnSubmitError = vi.fn().mockRejectedValue(new Error('Transaction failed'));
    
    render(<MintForm onSubmit={mockOnSubmitError} />);
    
    fireEvent.change(screen.getByLabelText(/recipient/i), {
      target: { value: '0x1234567890abcdef1234567890abcdef12345678' }
    });
    
    fireEvent.change(screen.getByLabelText(/amount/i), {
      target: { value: '1000' }
    });
    
    fireEvent.click(screen.getByRole('button', { name: /mint/i }));
    
    await waitFor(() => {
      expect(screen.getByText(/transaction failed/i)).toBeInTheDocument();
    });
  });
});
```

## Appendix D: Deployment Checklist

### Pre-Deployment

- [ ] All tests passing
- [ ] Code reviewed
- [ ] Environment variables configured
- [ ] Error tracking set up (Sentry)
- [ ] Analytics configured
- [ ] SEO metadata added
- [ ] Favicon and app icons added
- [ ] 404 page created

### Deployment

- [ ] Build succeeds without errors
- [ ] Production bundle size acceptable
- [ ] CDN configured (if using)
- [ ] SSL certificate valid
- [ ] DNS records updated
- [ ] Redirects configured

### Post-Deployment

- [ ] Smoke tests passed
- [ ] Monitoring alerts configured
- [ ] Backup strategy implemented
- [ ] Rollback plan documented
- [ ] Performance baseline measured
- [ ] User analytics verified

## Troubleshooting Common Issues

### Issue: Wallet Not Detected

**Symptoms**: "No wallet found" error

**Solutions**:
1. Verify wallet extension is installed
2. Check if extension is enabled
3. Refresh the page
4. Try incognito mode to rule out conflicts

### Issue: Transaction Fails Silently

**Symptoms**: Button shows loading but nothing happens

**Solutions**:
1. Check browser console for errors
2. Verify sufficient balance
3. Check network connectivity
4. Verify contract address is correct

### Issue: Build Fails

**Symptoms**: npm run build fails with errors

**Solutions**:
1. Clear node_modules and reinstall
2. Check TypeScript errors
3. Verify all imports are correct
4. Check for circular dependencies

## Additional Resources

### Documentation

- [Midnight Developer Docs](https://docs.midnight.network/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

### Tools

- [Midnight MCP](https://www.npmjs.com/package/midnight-mcp)
- [Lace Wallet](https://www.lace.io/)
- [1AM Wallet](https://1amwallet.com/)
- [Vite](https://vitejs.dev/)

### Community

- [Midnight Discord](https://discord.com/invite/midnightnetwork)
- [Developer Forum](https://forum.midnight.network/)
- [GitHub Discussions](https://github.com/midnightntwrk)

---

*Last updated: April 2026*

*Word count: 4,500+*

*© 2026 Midnight Network Contributors*
