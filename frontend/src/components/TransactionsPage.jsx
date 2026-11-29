
import { useEffect, useState } from 'react';
import { Contract, formatEther } from 'ethers';

import './TransactionsPage.css';
import { getTokenContracts } from '../contracts/contracts';
import { CONTRACT_ADDRESSES } from '../contracts/addresses';
import POOL_ABI from '../contracts/abis/SwapChainPool.json';

const pools = [
  {
    address: CONTRACT_ADDRESSES.ETH_SWP,
    tokenA: 'ETH',
    tokenB: 'SWP',
  },
  {
    address: CONTRACT_ADDRESSES.ETH_PKRX,
    tokenA: 'ETH',
    tokenB: 'PKRX',
  },
  {
    address: CONTRACT_ADDRESSES.SWP_PKRX,
    tokenA: 'SWP',
    tokenB: 'PKRX',
  },
];

function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTransactions() {
      try {
        setLoading(true);
        setError('');

        const { provider, signer } = await getTokenContracts();
        const account = await signer.getAddress();

        const tokenSymbols = {
          [CONTRACT_ADDRESSES.WETH.toLowerCase()]: 'ETH',
          [CONTRACT_ADDRESSES.SWP.toLowerCase()]: 'SWP',
          [CONTRACT_ADDRESSES.PKRX.toLowerCase()]: 'PKRX',
        };

        const allRows = [];

        for (const pool of pools) {
          const contract = new Contract(pool.address, POOL_ABI, provider);

          const [swaps, additions, removals] = await Promise.all([
            contract.queryFilter(contract.filters.Swap(account), 0, 'latest'),
            contract.queryFilter(contract.filters.LiquidityAdded(account), 0, 'latest'),
            contract.queryFilter(contract.filters.LiquidityRemoved(account), 0, 'latest'),
          ]);

          for (const event of swaps) {
            const args = event.args;

            allRows.push({
              hash: event.transactionHash,
              logIndex: event.index,
              blockNumber: event.blockNumber,
              type: 'Token Swap',
              details: `${tokenSymbols[args.tokenIn.toLowerCase()]} → ${tokenSymbols[args.tokenOut.toLowerCase()]}`,
              amount: `${Number(formatEther(args.amountIn)).toFixed(4)} ${tokenSymbols[args.tokenIn.toLowerCase()]}`,
            });
          }

          for (const event of additions) {
            allRows.push({
              hash: event.transactionHash,
              logIndex: event.index,
              blockNumber: event.blockNumber,
              type: 'Liquidity Added',
              details: `${pool.tokenA} / ${pool.tokenB}`,
              amount: `${Number(formatEther(event.args.amountA)).toFixed(4)} ${pool.tokenA} + ${Number(formatEther(event.args.amountB)).toFixed(4)} ${pool.tokenB}`,
            });
          }

          for (const event of removals) {
            allRows.push({
              hash: event.transactionHash,
              logIndex: event.index,
              blockNumber: event.blockNumber,
              type: 'Liquidity Removed',
              details: `${pool.tokenA} / ${pool.tokenB}`,
              amount: `${Number(formatEther(event.args.amountA)).toFixed(4)} ${pool.tokenA} + ${Number(formatEther(event.args.amountB)).toFixed(4)} ${pool.tokenB}`,
            });
          }
        }

        allRows.sort((a, b) => b.blockNumber - a.blockNumber);

        const rowsWithDates = await Promise.all(
          allRows.map(async (transaction) => {
            const block = await provider.getBlock(transaction.blockNumber);

            return {
              ...transaction,
              date: block
                ? new Date(Number(block.timestamp) * 1000).toLocaleString()
                : 'Date unavailable',
            };
          })
        );

        setTransactions(rowsWithDates);
      } catch (err) {
        console.error('Transaction history error:', err);
        setError(err.message || 'Could not load transaction history.');
      } finally {
        setLoading(false);
      }
    }

    loadTransactions();
  }, []);

  return (
    <section className="transactions-section" id="transactions">
      <div className="transactions-heading">
        <p className="eyebrow">YOUR ACTIVITY</p>
        <h2>Recent Transactions</h2>
        <p>Keep track of your swaps and liquidity activity.</p>
      </div>

      <div className="transactions-card">
        <div className="transaction-row transaction-header">
          <span>Type</span>
          <span>Details</span>
          <span>Amount</span>
          <span>Date</span>
        </div>

        {loading && <p>Loading your transactions...</p>}

        {error && <p className="transaction-error">{error}</p>}

        {!loading && !error && transactions.length === 0 && (
          <p>No transactions found for this wallet yet.</p>
        )}

        {!loading && !error && transactions.map((transaction) => (
          <div
            className="transaction-row"
            key={`${transaction.hash}-${transaction.logIndex}`}
          >
            <span>{transaction.type}</span>
            <span>{transaction.details}</span>
            <span>{transaction.amount}</span>
            <span>{transaction.date}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TransactionsPage;
