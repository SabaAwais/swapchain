
import { useState, useEffect } from 'react';
import { Contract, formatEther, parseEther } from 'ethers';
import './SwapCard.css';

import POOL_ABI from '../contracts/abis/SwapChainPool.json';
import { getTokenContracts } from '../contracts/contracts';
import { CONTRACT_ADDRESSES } from '../contracts/addresses';

const poolAddresses = {
  'ETH-SWP': CONTRACT_ADDRESSES.ETH_SWP,
  'ETH-PKRX': CONTRACT_ADDRESSES.ETH_PKRX,
  'PKRX-SWP': CONTRACT_ADDRESSES.SWP_PKRX,
};

function SwapCard() {
  const [fromToken, setFromToken] = useState('ETH');
  const [toToken, setToToken] = useState('SWP');
  const [amount, setAmount] = useState('');
  const [receiveAmount, setReceiveAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const switchTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setReceiveAmount('');
  };

  useEffect(() => {
    let cancelled = false;

    async function getQuote() {
      setReceiveAmount('');

      if (!amount || Number(amount) <= 0 || fromToken === toToken) return;

      try {
        const { provider } = await getTokenContracts();

        const pair = [fromToken, toToken].sort().join('-');
        const poolAddress = poolAddresses[pair];

        if (!poolAddress) return;

        const pool = new Contract(poolAddress, POOL_ABI, provider);
        const tokenAddresses = {
          ETH: CONTRACT_ADDRESSES.WETH,
          SWP: CONTRACT_ADDRESSES.SWP,
          PKRX: CONTRACT_ADDRESSES.PKRX,
        };

        const quote = await pool.getAmountOut(
          tokenAddresses[fromToken],
          parseEther(amount)
        );

        if (!cancelled) {
          setReceiveAmount(formatEther(quote));
        }
      } catch (error) {
        console.error('Quote failed:', error);
        if (!cancelled) setReceiveAmount('Quote unavailable');
      }
    }

    getQuote();

    return () => {
      cancelled = true;
    };
  }, [amount, fromToken, toToken]);

  async function handleSwap() {
    try {
      setLoading(true);
      setMessage('Connecting wallet...');

      const { signer, WETH, SWP, PKRX } = await getTokenContracts();

      const tokenContracts = { ETH: WETH, SWP, PKRX };
      const tokenAddresses = {
        ETH: CONTRACT_ADDRESSES.WETH,
        SWP: CONTRACT_ADDRESSES.SWP,
        PKRX: CONTRACT_ADDRESSES.PKRX,
      };

      const pair = [fromToken, toToken].sort().join('-');
      const poolAddress = poolAddresses[pair];

      if (!poolAddress) throw new Error('Pool not found.');
      if (fromToken === toToken) throw new Error('Choose two different tokens.');
      if (!amount || Number(amount) <= 0) throw new Error('Enter a valid amount.');

      const inputAmount = parseEther(amount);

      if (fromToken === 'ETH') {
        setMessage('Wrapping ETH...');
        await (await WETH.deposit({ value: inputAmount })).wait();
      }

      const inputToken = tokenContracts[fromToken];

      setMessage('Approving token...');
      await (await inputToken.approve(poolAddress, inputAmount)).wait();

      const pool = new Contract(poolAddress, POOL_ABI, signer);

      const tokenInAddress = tokenAddresses[fromToken];

      setMessage('Calculating minimum output...');

      const expectedOutput = await pool.getAmountOut(
        tokenInAddress,
        inputAmount
      );

      // Allow 1% slippage.
      const minAmountOut = expectedOutput * 99n / 100n;

      setMessage('Confirming swap...');

      const walletAddress = await signer.getAddress();

const wethBalanceBefore =
  toToken === 'ETH'
    ? await WETH.balanceOf(walletAddress)
    : 0n;

      const transaction = await pool.swap(
        tokenInAddress,
        inputAmount,
        minAmountOut
      );

      setMessage('Waiting for confirmation...');
      
await transaction.wait();

// Convert only the newly received WETH into regular ETH.
if (toToken === 'ETH') {
  setMessage('Unwrapping WETH into ETH...');

  const wethBalanceAfter = await WETH.balanceOf(walletAddress);
  const receivedWETH = wethBalanceAfter - wethBalanceBefore;

  if (receivedWETH > 0n) {
    await (await WETH.withdraw(receivedWETH)).wait();
  }
}


setMessage('Swap completed successfully!');

      setAmount('');
      setReceiveAmount('');
    } catch (error) {
      console.error('Swap failed:', error);
      setMessage(
        error.shortMessage ||
        error.reason ||
        error.message ||
        'Swap failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="swap-card">
      <div className="swap-header">
        <div>
          <h2>Swap Tokens</h2>
          <p>Trade tokens instantly</p>
        </div>
        <span className="settings-icon">⚙</span>
      </div>

      <div className="token-box">
        <label>You Pay</label>
        <div className="token-input">
          <input
            type="number"
            min="0"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select
            value={fromToken}
            onChange={(e) => setFromToken(e.target.value)}
          >
            <option value="ETH">ETH</option>
            <option value="SWP">SWP</option>
            <option value="PKRX">PKRX</option>
          </select>
        </div>
      </div>

      <button className="switch-button" onClick={switchTokens}>
        ↓
      </button>

      <div className="token-box">
        <label>You Receive</label>
        <div className="token-input">
          <input
            type="text"
            placeholder="Expected amount"
            value={receiveAmount}
            disabled
          />

          <select
            value={toToken}
            onChange={(e) => setToToken(e.target.value)}
          >
            <option value="ETH">ETH</option>
            <option value="SWP">SWP</option>
            <option value="PKRX">PKRX</option>
          </select>
        </div>
      </div>

      <div className="swap-info">
        <span>Trading Fee</span>
        <span>0.3%</span>
      </div>

      <button
        className="swap-button"
        onClick={handleSwap}
        disabled={loading || !amount || !receiveAmount || fromToken === toToken}
      >
        {loading ? 'Processing...' : 'Swap'}
      </button>

      {message && <p className="swap-note">{message}</p>}

      <p className="swap-note">
        Powered by SwapChain Smart Contracts
      </p>
    </div>
  );
}

export default SwapCard;
