import React, { useState } from 'react';
import type { Transaction } from '../App';

interface MintFormProps {
  onSubmit: (tx: Omit<Transaction, 'timestamp' | 'status'>) => void;
}

export const MintForm: React.FC<MintFormProps> = ({ onSubmit }) => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 模拟铸造操作
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockHash = `0x${Math.random().toString(16).slice(2).padStart(64, '0')}`;
      
      onSubmit({
        type: 'mint',
        hash: mockHash,
        amount: BigInt(amount)
      });

      // 重置表单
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
        <h2 className="text-white text-2xl font-bold mb-2">💰 铸造 Shielded Token</h2>
        <p className="text-white/60">
          铸造新的 shielded tokens 到您的钱包
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            接收地址
          </label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500 transition-colors"
            required
          />
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            铸造数量
          </label>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1000"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500 transition-colors"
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
        {loading ? '铸造中...' : '铸造 Token'}
      </button>

      <div className="bg-white/5 rounded-lg p-4 text-sm">
        <h4 className="text-white/80 font-medium mb-2">ℹ️ 铸造说明</h4>
        <ul className="text-white/60 space-y-1 list-disc list-inside">
          <li>新铸造的 tokens 会立即进入您的钱包</li>
          <li>铸造操作会生成零知识证明保护隐私</li>
          <li>每次铸造都会增加总供应量</li>
        </ul>
      </div>
    </form>
  );
};
