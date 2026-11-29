

import RemoveLiquidity from './RemoveLiquidity';
import AddLiquidity from './AddLiquidity';
import { useEffect, useState } from 'react';
import { Contract, formatEther } from 'ethers';
import './PoolPage.css';

import POOL_ABI from '../contracts/abis/SwapChainPool.json';
import { CONTRACT_ADDRESSES } from '../contracts/addresses';

const pools = [
  {
    name: 'ETH / SWP',
    tokenA: 'ETH',
    tokenB: 'SWP',
    address: CONTRACT_ADDRESSES.ETH_SWP,
  },
  {
    name: 'ETH / PKRX',
    tokenA: 'ETH',
    tokenB: 'PKRX',
    address: CONTRACT_ADDRESSES.ETH_PKRX,
  },
  {
    name: 'SWP / PKRX',
    tokenA: 'SWP',
    tokenB: 'PKRX',
    address: CONTRACT_ADDRESSES.SWP_PKRX,
  },
];

function PoolPage() {
  const [reserves, setReserves] = useState({});
const [selectedPool, setSelectedPool] = useState(null);
const [showRemoveLiquidity, setShowRemoveLiquidity] = useState(null);
  useEffect(() => {
    async function loadPoolReserves() {
      if (!window.ethereum) return;

      try {
        const { BrowserProvider } = await import('ethers');
        const provider = new BrowserProvider(window.ethereum);

        const results = await Promise.all(
          pools.map(async (pool) => {
            const contract = new Contract(
              pool.address,
              POOL_ABI,
              provider
            );

            const [reserveA, reserveB] = await Promise.all([
  contract.reserveA(),
  contract.reserveB(),
]);

            return {
              name: pool.name,
              reserveA: Number(formatEther(reserveA)).toLocaleString(
                'en-US',
                { maximumFractionDigits: 4 }
              ),
              reserveB: Number(formatEther(reserveB)).toLocaleString(
                'en-US',
                { maximumFractionDigits: 4 }
              ),
            };
          })
        );

        const updatedReserves = {};
        results.forEach((pool) => {
          updatedReserves[pool.name] = pool;
        });

        setReserves(updatedReserves);
      } catch (error) {
        console.error('Pool reserves loading failed:', error);
      }
    }

    loadPoolReserves();
  }, []);

  return (
    <section className="pool-section" id="pool">
      <div className="pool-heading">
        <p className="eyebrow">SWAPCHAIN LIQUIDITY</p>
        <h2>Liquidity Pools</h2>
        <p>Provide liquidity and earn a share of trading fees.</p>
      </div>

      <div className="pool-grid">
        {pools.map((pool) => (
          <div className="pool-card" key={pool.name}>
            <div className="pool-icons">
              <span>{pool.tokenA}</span>
              <span>{pool.tokenB}</span>
            </div>

            <h3>{pool.name}</h3>
            <p>Liquidity Pool</p>

            <div className="pool-details">
              <span>Pool reserves</span>
              <div>
                {reserves[pool.name] ? (
                  <>
                    <p>{pool.tokenA}: {reserves[pool.name].reserveA}</p>
                    <p>{pool.tokenB}: {reserves[pool.name].reserveB}</p>
                  </>
                ) : (
                  <span>Loading reserves...</span>
                )}
              </div>
            </div>

            <button
  className="pool-button"
  onClick={() => setSelectedPool(pool)}
>
  Add Liquidity
</button>
<button
  className="pool-button"
  onClick={() => setShowRemoveLiquidity(pool)}
>
  Remove Liquidity
</button>
          </div>
        ))}
      </div>
      {selectedPool && (
  <AddLiquidity
    pool={selectedPool}
    onClose={() => setSelectedPool(null)}
    onSuccess={() => {
      setSelectedPool(null);
      window.location.reload();
    }}
  />
)}
{showRemoveLiquidity && (
  <RemoveLiquidity
    pool={showRemoveLiquidity}
    onClose={() => setShowRemoveLiquidity(null)}
    onSuccess={() => {
      setShowRemoveLiquidity(null);
      window.location.reload();
    }}
  />
)}
    </section>
  );
}

export default PoolPage;
