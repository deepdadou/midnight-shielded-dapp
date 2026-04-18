import React from 'react';

interface BalanceDisplayProps {
  address: string | null;
}

export const BalanceDisplay: React.FC<BalanceDisplayProps> = ({ address }) => {
  // 模拟余额数据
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
      <h3 className="text-white font-semibold mb-4">💰 余额</h3>
      
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-lg p-4">
          <div className="text-white/60 text-sm mb-1">Shielded Balance</div>
          <div className="text-white text-2xl font-bold">
            {formatBalance(balance.shielded)}
          </div>
          <div className="text-white/40 text-xs mt-1">私密余额</div>
        </div>

        <div className="bg-white/5 rounded-lg p-4">
          <div className="text-white/60 text-sm mb-1">Transparent Balance</div>
          <div className="text-white text-xl font-semibold">
            {formatBalance(balance.transparent)}
          </div>
          <div className="text-white/40 text-xs mt-1">公开余额</div>
        </div>

        {balance.pending > 0n && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <div className="text-yellow-400/60 text-sm mb-1">Pending</div>
            <div className="text-yellow-400 text-lg font-medium">
              {formatBalance(balance.pending)}
            </div>
            <div className="text-yellow-400/40 text-xs mt-1">等待确认</div>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="text-white/40 text-xs">
          地址：{address ? `${address.slice(0, 8)}...${address.slice(-6)}` : '未连接'}
        </div>
      </div>
    </div>
  );
};
