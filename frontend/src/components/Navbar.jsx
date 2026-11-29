
import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, formatEther } from 'ethers';
import './Navbar.css';

function Navbar() {
  const [account, setAccount] = useState('');
  const [chainId, setChainId] = useState('');
  const [balance, setBalance] = useState('0.0000');

  const updateBalance = useCallback(async (address) => {
    if (!window.ethereum || !address) {
      setBalance('0.0000');
      return;
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const balanceWei = await provider.getBalance(address);
      setBalance(Number(formatEther(balanceWei)).toFixed(4));
    } catch (error) {
      console.error('Balance update failed:', error);
    }
  }, []);

  async function connectWallet() {
    if (!window.ethereum) {
      alert('Please install MetaMask first!');
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const selectedAccount = accounts[0] || '';
      setAccount(selectedAccount);
      await updateBalance(selectedAccount);

      const network = await window.ethereum.request({
        method: 'eth_chainId',
      });

      setChainId(network);
    } catch (error) {
      console.error('Wallet connection failed:', error);
      alert('Wallet connection was unsuccessful.');
    }
  }

  useEffect(() => {
    if (!window.ethereum) return;

    async function checkWallet() {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts',
        });

        const selectedAccount = accounts[0] || '';
        setAccount(selectedAccount);
        await updateBalance(selectedAccount);

        const network = await window.ethereum.request({
          method: 'eth_chainId',
        });

        setChainId(network);
      } catch (error) {
        console.error('Wallet check failed:', error);
      }
    }

    checkWallet();

    function handleAccountsChanged(accounts) {
      const selectedAccount = accounts[0] || '';
      setAccount(selectedAccount);
      updateBalance(selectedAccount);
    }

    function handleChainChanged(newChainId) {
      setChainId(newChainId);
      if (account) updateBalance(account);
    }

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [updateBalance]);

  const networkName =
    chainId === '0x7a69'
      ? 'Hardhat Local'
      : chainId
        ? `Chain ID: ${parseInt(chainId, 16)}`
        : 'Network not detected';

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <div className="logo-icon">S</div>
        <span>SwapChain</span>
      </div>

      <div className="navbar-links">
        <a href="#swap" className="active">Swap</a>
        <a href="#pool">Pool</a>
        <a href="#transactions">Transactions</a>
      </div>

      <div className="navbar-right">
        <div className="network-status">
          <span className="status-dot"></span>
          {networkName}
        </div>

        {account && (
          <div className="wallet-balance">
            {balance} ETH
          </div>
        )}

        <button className="connect-wallet" onClick={connectWallet}>
          {account
            ? `${account.slice(0, 6)}...${account.slice(-4)}`
            : 'Connect Wallet'}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
