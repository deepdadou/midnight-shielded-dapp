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
          断开
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <select className="bg-white/10 text-white px-3 py-2 rounded-lg text-sm border border-white/10 focus:outline-none focus:border-purple-500">
        <option value="lace" className="bg-gray-800">Lace</option>
        <option value="1am" className="bg-gray-800">1AM Wallet</option>
      </select>
      <button
        onClick={onConnect}
        className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
      >
        连接钱包
      </button>
    </div>
  );
};
