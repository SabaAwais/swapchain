
import { useState, useEffect } from 'react';
import { formatEther } from 'ethers';
import { getTokenContracts } from '../contracts/contracts';
import './TokenBalances.css';

function TokenBalances() {
  const [account, setAccount] = useState('');
  const [balances, setBalances] = useState({
    ETH: '0.0000',
    SWP: '0.0000',
    PKRX: '0.0000',
  });

  useEffect(() => {
    if (!window.ethereum) return;

    async function checkAccount() {
      const accounts = await window.ethereum.request({
        method: 'eth_accounts',
      });

      setAccount(accounts[0] || '');
    }

    checkAccount();

    function handleAccountsChanged(accounts) {
      setAccount(accounts[0] || '');
    }

    window.ethereum.on('accountsChanged', handleAccountsChanged);

    return () => {
      window.ethereum.removeListener(
        'accountsChanged',
        handleAccountsChanged
      );
    };
  }, []);

  useEffect(() => {
    if (!account) {
      setBalances({ ETH: '0.0000', SWP: '0.0000', PKRX: '0.0000' });
      return;
    }

    async function loadBalances() {
      try {
        const { provider, SWP, PKRX } = await getTokenContracts();

        const [ethBalance, swpBalance, pkrxBalance] = await Promise.all([
          provider.getBalance(account),
          SWP.balanceOf(account),
          PKRX.balanceOf(account),
        ]);

        setBalances({
          ETH: Number(formatEther(ethBalance)).toFixed(4),
          SWP: Number(formatEther(swpBalance)).toFixed(4),
          PKRX: Number(formatEther(pkrxBalance)).toFixed(4),
        });
      } catch (error) {
        console.error('Token balance loading failed:', error);
      }
    }

    loadBalances();
  }, [account]);

  return (
    <section className="token-balances">
      <h2>Your Wallet Balances</h2>

      <div className="balance-list">
        <div className="balance-item">
          <span>ETH</span>
          <strong>{balances.ETH}</strong>
        </div>

        <div className="balance-item">
          <span>SWP</span>
          <strong>{balances.SWP}</strong>
        </div>

        <div className="balance-item">
          <span>PKRX</span>
          <strong>Rs. {balances.PKRX}</strong>
        </div>
      </div>
    </section>
  );
}

export default TokenBalances;
