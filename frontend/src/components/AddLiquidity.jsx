
import { useState } from 'react';
import { Contract, parseEther } from 'ethers';
import './AddLiquidity.css';

import POOL_ABI from '../contracts/abis/SwapChainPool.json';
import { getTokenContracts } from '../contracts/contracts';

function AddLiquidity({ pool, onClose, onSuccess }) {
  const [amountA, setAmountA] = useState('');
  const [amountB, setAmountB] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleAddLiquidity() {
    try {
      setLoading(true);
      setMessage('Connecting to wallet...');

      const { signer, WETH, SWP, PKRX } = await getTokenContracts();

      const tokenContracts = {
        ETH: WETH,
        SWP,
        PKRX,
      };

      const tokenA = tokenContracts[pool.tokenA];
      const tokenB = tokenContracts[pool.tokenB];

      const valueA = parseEther(amountA);
      const valueB = parseEther(amountB);

      if (valueA <= 0n || valueB <= 0n) {
        throw new Error('Both amounts must be greater than zero.');
      }

      setMessage('Preparing tokens...');

      // ETH pools use WETH, so wrap the ETH first.
      if (pool.tokenA === 'ETH') {
        await (await WETH.deposit({ value: valueA })).wait();
      }

      if (pool.tokenB === 'ETH') {
        await (await WETH.deposit({ value: valueB })).wait();
      }

      const poolContract = new Contract(
        pool.address,
        POOL_ABI,
        signer
      );

      setMessage('Approving tokens...');

      await (await tokenA.approve(pool.address, valueA)).wait();
      await (await tokenB.approve(pool.address, valueB)).wait();

      setMessage('Adding liquidity...');

      await (await poolContract.addLiquidity(valueA, valueB)).wait();

      setMessage('Liquidity added successfully!');

      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      setMessage(error.shortMessage || error.reason || error.message || 'Transaction failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="liquidity-modal">
      <div className="liquidity-form">
        <button className="close-button" onClick={onClose}>×</button>

        <h2>Add Liquidity</h2>
        <p>Deposit tokens into the {pool.name} pool.</p>

        <label>{pool.tokenA} Amount</label>
        <input
          type="number"
          min="0"
          step="any"
          placeholder={`Enter ${pool.tokenA} amount`}
          value={amountA}
          onChange={(e) => setAmountA(e.target.value)}
        />

        <label>{pool.tokenB} Amount</label>
        <input
          type="number"
          min="0"
          step="any"
          placeholder={`Enter ${pool.tokenB} amount`}
          value={amountB}
          onChange={(e) => setAmountB(e.target.value)}
        />

        <button
          className="pool-button"
          onClick={handleAddLiquidity}
          disabled={loading || !amountA || !amountB}
        >
          {loading ? 'Processing...' : 'Confirm Add Liquidity'}
        </button>

        {message && <p className="liquidity-message">{message}</p>}
      </div>
    </div>
  );
}

export default AddLiquidity;
