
import Navbar from './components/Navbar';
import SwapCard from './components/SwapCard';
import PoolPage from './components/PoolPage';
import TransactionsPage from './components/TransactionsPage';
import TokenBalances from './components/TokenBalances';
import './App.css';

function App() {
  return (
    <div className="app">
      <Navbar />
      <TokenBalances />
      <main className="main-content">
        <div className="welcome-section">
          <p className="eyebrow">DECENTRALIZED EXCHANGE</p>

          <h1>
            Trade smarter with <span>SwapChain.</span>
          </h1>

          <p className="subtitle">
            Swap tokens instantly, explore liquidity pools,
            and experience decentralized trading.
          </p>
        </div>

        <SwapCard />
        <PoolPage />
        <TransactionsPage />
      </main>
    </div>
  );
}

export default App;
