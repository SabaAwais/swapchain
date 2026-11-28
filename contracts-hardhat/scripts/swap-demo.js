const { ethers } = require("hardhat");
const d = require("../deployments.localhost.json");

async function main() {
  const user = (await ethers.getSigners())[3];
  const swp = await ethers.getContractAt("SwapToken", d.SWP, user);
  const pkrx = await ethers.getContractAt("PKRX", d.PKRX, user);
  const pool = await ethers.getContractAt("SwapChainPool", d.SWP_PKRX, user);
  const f = ethers.formatEther, e = ethers.parseEther;

  console.log("Before: SWP", f(await swp.balanceOf(user.address)), "PKRX", f(await pkrx.balanceOf(user.address)));
  console.log("Quote for 10 SWP:", f(await pool.getAmountOut(d.SWP, e("10"))), "PKRX");

  await (await swp.approve(d.SWP_PKRX, e("10"))).wait();
  await (await pool.swap(d.SWP, e("10"), 0)).wait();

  console.log("After:  SWP", f(await swp.balanceOf(user.address)), "PKRX", f(await pkrx.balanceOf(user.address)));
}
main().catch(console.error);