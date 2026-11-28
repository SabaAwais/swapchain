# SwapChain

A simplified decentralized exchange (DEX) inspired by Uniswap. Users can swap tokens, provide liquidity, and earn a share of trading fees.

## Features
- MetaMask wallet connection
- Token swapping with live exchange rate (amounts shown in Rs for PKRX)
- Liquidity pools (add and remove liquidity)
- LP rewards from trading fees
- Transaction history

## Tokens and Pools
- ETH (native), SWP (custom ERC-20), PKRX (mock Pakistani rupee stablecoin, test only)
- Pools: ETH/SWP, ETH/PKRX, SWP/PKRX
- Pricing uses the AMM formula `x * y = k` with a 0.3% fee paid to liquidity providers.

## Tech Stack
Ethereum, Solidity, Hardhat, OpenZeppelin, React, Ethers.js, MetaMask

## Project Structure
```
swapchain/
├── contracts-hardhat/   # Smart contracts, tests, deploy scripts
└── frontend/            # React app
```

## Team
| Member | Role | Branch |
|--------|------|--------|
| Member 1 | Solidity contracts and Hardhat | `contracts` |
| Member 2 | React frontend and UI | `frontend` |
| Member 3 | Ethers.js, MetaMask, testing | `integration` |

## Getting Started
Requirements: Node 20+, Git, MetaMask.

```bash
git clone https://github.com/SabaAwais/swapchain.git
cd swapchain

# Contracts
cd contracts-hardhat
npm install
npx hardhat compile
npx hardhat test
npx hardhat node          # local blockchain
npx hardhat run scripts/deploy.js --network localhost

# Frontend
cd ../frontend
npm install
npm start
```

## Git Workflow
1. Never commit to `main`. Work on your own branch.
2. Before starting: `git pull origin main`
3. Save work: `git add .` then `git commit -m "message"` then `git push`
4. Open a Pull Request into `main` on GitHub. A teammate reviews and merges.
5. Never commit `node_modules`, `.env`, or private keys.

## Roadmap
- [x] Project setup
- [ ] Smart contracts (tokens, pool, swap, fees)
- [ ] Contract tests
- [ ] Frontend
- [ ] Integration
- [ ] Deployment (local, then Sepolia)