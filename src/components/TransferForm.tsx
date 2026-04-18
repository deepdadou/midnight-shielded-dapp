import React, { useState } from 'react';
import type { Transaction } from '../App';

interface TransferFormProps {
  onSubmit: (tx: Omit<Transaction, 'timestamp' | 'status'>) => void;
}

export const TransferForm: React.FC<TransferFormProps> = ({ onSubmit }) => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 模拟转移操作
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockHash = `0x${Math.random().toString(16).slice(2).padStart(64, '0')}`;
      
      onSubmit({
        type: 'transfer',
        hash: mockHash,
        amount: BigInt(amount)
      });

      setRecipient('');
      setAmount('');
    } catch (error) {
      console.error('Transfer failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-white text-2xl font-bold mb-2">💸 转移 Shielded Token</h2>
        <p className="text-white/60">
          发送 shielded tokens 到其他地址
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
            转移数量
          </label>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="500"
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
        {loading ? '转移中...' : '确认转移'}
      </button>

      <div className="bg-white/5 rounded-lg p-4 text-sm">
        <h4 className="text-white/80 font-medium mb-2">ℹ️ 转移说明</h4>
        <ul className="text-white/60 space-y-1 list-disc list-inside">
          <li>转移操作完全隐私，金额和地址都加密</li>
          <li>找零会自动返回到您的钱包</li>
          <li>需要等待区块确认才能使用新收到的 tokens</li>
        </ul>
      </div>
    </form>
  );
};
