const { ethers } = require("hardhat");
const d = require("../deployments.localhost.json");

async function main() {
  const user = (await ethers.getSigners())[3]; // account #3
  const swp = await ethers.getContractAt("SwapToken", d.SWP, user);
  const pkrx = await ethers.getContractAt("PKRX", d.PKRX, user);
  const weth = await ethers.getContractAt("WETH", d.WETH, user);

  await (await swp.faucet()).wait();
  await (await pkrx.faucet()).wait();
  await (await weth.deposit({ value: ethers.parseEther("5") })).wait();

  console.log("SWP:", ethers.formatEther(await swp.balanceOf(user.address)));
  console.log("PKRX:", ethers.formatEther(await pkrx.balanceOf(user.address)));
  console.log("WETH:", ethers.formatEther(await weth.balanceOf(user.address)));
}
main().catch(console.error);