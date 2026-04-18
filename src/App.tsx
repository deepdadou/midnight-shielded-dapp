import React, { useState } from 'react';
import { WalletConnect } from './components/WalletConnect';
import { MintForm } from './components/MintForm';
import { TransferForm } from './components/TransferForm';
import { BurnForm } from './components/BurnForm';
import { BalanceDisplay } from './components/BalanceDisplay';
import { useWallet } from './hooks/useWallet';

export interface Transaction {
  type: 'mint' | 'transfer' | 'burn';
  hash: string;
  amount: bigint;
  timestamp: Date;
  status: 'pending' | 'confirmed' | 'failed';
}

const App: React.FC = () => {
  const { isConnected, address, connect, disconnect } = useWallet();
  const [activeTab, setActiveTab] = useState<'mint' | 'transfer' | 'burn'>('mint');
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const handleTransaction = (tx: Omit<Transaction, 'timestamp' | 'status'>) => {
    setTransactions(prev => [
      {
        ...tx,
        timestamp: new Date(),
        status: 'pending'
      },
      ...prev
    ]);

    // 模拟交易确认
    setTimeout(() => {
      setTransactions(prev =>
        prev.map(tx =>
          tx.hash === tx.hash ? { ...tx, status: 'confirmed' } : tx
        )
      );
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <h1 className="text-white text-xl font-bold">Shielded Token dApp</h1>
          </div>
          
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
            <div className="text-white/60 text-lg mb-4">
              👋 欢迎使用 Shielded Token dApp
            </div>
            <p className="text-white/40 mb-8">
              连接钱包开始铸造、转移和销毁 shielded tokens
            </p>
            <button
              onClick={connect}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              连接钱包
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Operations */}
            <div className="lg:col-span-2 space-y-6">
              {/* Tab Navigation */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-2 flex gap-2">
                <button
                  onClick={() => setActiveTab('mint')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                    activeTab === 'mint'
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  💰 铸造
                </button>
                <button
                  onClick={() => setActiveTab('transfer')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                    activeTab === 'transfer'
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  💸 转移
                </button>
                <button
                  onClick={() => setActiveTab('burn')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                    activeTab === 'burn'
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  🔥 销毁
                </button>
              </div>

              {/* Operation Forms */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6">
                {activeTab === 'mint' && (
                  <MintForm onSubmit={handleTransaction} />
                )}
                {activeTab === 'transfer' && (
                  <TransferForm onSubmit={handleTransaction} />
                )}
                {activeTab === 'burn' && (
                  <BurnForm onSubmit={handleTransaction} />
                )}
              </div>
            </div>

            {/* Right Column - Balance & History */}
            <div className="space-y-6">
              <BalanceDisplay address={address} />
              
              {/* Transaction History */}
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6">
                <h3 className="text-white font-semibold mb-4">交易历史</h3>
                {transactions.length === 0 ? (
                  <p className="text-white/40 text-sm">暂无交易</p>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx, index) => (
                      <div
                        key={index}
                        className="bg-white/5 rounded-lg p-3 text-sm"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white/60 capitalize">
                            {tx.type}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-xs ${
                              tx.status === 'confirmed'
                                ? 'bg-green-500/20 text-green-400'
                                : tx.status === 'pending'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </div>
                        <div className="text-white/80 font-mono text-xs truncate">
                          {tx.hash}
                        </div>
                        <div className="text-white/40 text-xs mt-1">
                          {tx.timestamp.toLocaleTimeString()}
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

      {/* Footer */}
      <footer className="border-t border-white/10 mt-20">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-white/40 text-sm">
          Built on Midnight Network • Privacy-Preserving Shielded Tokens
        </div>
      </footer>
    </div>
  );
};

export default App;
