
import { Contract, BrowserProvider } from 'ethers';

import WETH_ABI from './abis/WETH.json';
import SWP_ABI from './abis/SwapToken.json';
import PKRX_ABI from './abis/PKRX.json';

import { CONTRACT_ADDRESSES } from './addresses';

export async function getTokenContracts() {
  if (!window.ethereum) {
    throw new Error('Please install MetaMask.');
  }

  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  return {
    provider,
    signer,
    WETH: new Contract(CONTRACT_ADDRESSES.WETH, WETH_ABI, signer),
    SWP: new Contract(CONTRACT_ADDRESSES.SWP, SWP_ABI, signer),
    PKRX: new Contract(CONTRACT_ADDRESSES.PKRX, PKRX_ABI, signer),
  };
}
