import React, { useState } from 'react';
import type { Transaction } from '../App';

interface BurnFormProps {
  onSubmit: (tx: Omit<Transaction, 'timestamp' | 'status'>) => void;
}

export const BurnForm: React.FC<BurnFormProps> = ({ onSubmit }) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 模拟销毁操作
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockHash = `0x${Math.random().toString(16).slice(2).padStart(64, '0')}`;
      
      onSubmit({
        type: 'burn',
        hash: mockHash,
        amount: BigInt(amount)
      });

      setAmount('');
    } catch (error) {
      console.error('Burn failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-white text-2xl font-bold mb-2">🔥 销毁 Shielded Token</h2>
        <p className="text-white/60">
          永久销毁 tokens，减少总供应量
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            销毁数量
          </label>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100"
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
            : 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:opacity-90'
        }`}
      >
        {loading ? '销毁中...' : '确认销毁'}
      </button>

      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-sm">
        <h4 className="text-red-400 font-medium mb-2">⚠️ 警告</h4>
        <ul className="text-white/60 space-y-1 list-disc list-inside">
          <li>销毁操作不可逆转</li>
          <li>销毁的 tokens 将永久消失</li>
          <li>总供应量会相应减少</li>
        </ul>
      </div>
    </form>
  );
};
