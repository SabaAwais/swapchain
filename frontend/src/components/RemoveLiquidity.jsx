
import { useState } from 'react';
import { Contract, formatEther, parseEther } from 'ethers';
import './RemoveLiquidity.css';

import POOL_ABI from '../contracts/abis/SwapChainPool.json';
import { getTokenContracts } from '../contracts/contracts';

function RemoveLiquidity({ pool, onClose, onSuccess }) {
  const [lpAmount, setLpAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [lpBalance, setLpBalance] = useState(null);

  async function loadBalance() {
    try {
      const { signer } = await getTokenContracts();

      const poolContract = new Contract(
        pool.address,
        POOL_ABI,
        signer
      );

      const address = await signer.getAddress();
      const balance = await poolContract.balanceOf(address);

      setLpBalance(formatEther(balance));
    } catch (error) {
      console.error(error);
      setMessage('Could not load your LP token balance.');
    }
  }

  async function handleRemoveLiquidity() {
    try {
      setLoading(true);
      setMessage('Processing withdrawal...');

      const { signer } = await getTokenContracts();

      const poolContract = new Contract(
        pool.address,
        POOL_ABI,
        signer
      );

      const amount = parseEther(lpAmount);

      if (amount <= 0n) {
        throw new Error('Enter an amount greater than zero.');
      }

      const address = await signer.getAddress();
      const balance = await poolContract.balanceOf(address);

      if (amount > balance) {
        throw new Error('You do not have enough LP tokens.');
      }

      const transaction = await poolContract.removeLiquidity(amount);
      await transaction.wait();

      setMessage('Liquidity removed successfully!');

      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      setMessage(
        error.shortMessage ||
        error.reason ||
        error.message ||
        'Withdrawal failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="liquidity-modal">
      <div className="liquidity-form">
        <button className="close-button" onClick={onClose}>×</button>

        <h2>Remove Liquidity</h2>
        <p>Withdraw your share from the {pool.name} pool.</p>

        <button
          className="pool-button"
          onClick={loadBalance}
          disabled={loading}
        >
          Check My LP Balance
        </button>

        {lpBalance !== null && (
          <p>Your LP Balance: {Number(lpBalance).toFixed(6)}</p>
        )}

        <label>LP Token Amount</label>
        <input
          type="number"
          min="0"
          step="any"
          placeholder="Enter LP token amount"
          value={lpAmount}
          onChange={(e) => setLpAmount(e.target.value)}
        />

        <button
          className="pool-button"
          onClick={handleRemoveLiquidity}
          disabled={loading || !lpAmount}
        >
          {loading ? 'Processing...' : 'Confirm Remove Liquidity'}
        </button>

        {message && <p className="liquidity-message">{message}</p>}
      </div>
    </div>
  );
}

export default RemoveLiquidity;
