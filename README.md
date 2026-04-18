# Building a Shielded Token dApp with UI

完整的 Shielded Token dApp，包含：
- Compact 智能合约
- TypeScript API 层
- React 前端界面
- 钱包集成（Lace/1AM）

## 项目结构

```
issue-326-dapp-ui/
├── contracts/
│   └── ShieldedToken.compact      # Compact 合约
├── src/
│   ├── api/
│   │   └── shieldedToken.ts       # API 层
│   ├── components/
│   │   ├── WalletConnect.tsx      # 钱包连接
│   │   ├── MintForm.tsx           # 铸造表单
│   │   ├── TransferForm.tsx       # 转移表单
│   │   ├── BurnForm.tsx           # 销毁表单
│   │   └── BalanceDisplay.tsx     # 余额显示
│   ├── hooks/
│   │   └── useWallet.ts           # 钱包 Hook
│   ├── App.tsx                     # 主应用
│   └── main.tsx                    # 入口
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

## 功能特性

- ✅ 钱包连接（支持 Lace 和 1AM）
- ✅ 铸造 shielded tokens
- ✅ 转移 shielded tokens
- ✅ 销毁 shielded tokens
- ✅ 实时余额显示
- ✅ 交易历史记录
- ✅ 响应式设计

## 技术栈

- React 18
- TypeScript
- Vite
- Midnight SDK
- Tailwind CSS

## 许可证

MIT
