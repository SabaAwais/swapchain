const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
  const e = ethers.parseEther;
  const [deployer] = await ethers.getSigners();

  const weth = await (await ethers.getContractFactory("WETH")).deploy();
  const swp = await (await ethers.getContractFactory("SwapToken")).deploy();
  const pkrx = await (await ethers.getContractFactory("PKRX")).deploy();
  const Pool = await ethers.getContractFactory("SwapChainPool");

  const ethSwp = await Pool.deploy(weth.target, swp.target, "LP ETH-SWP", "LP-ETH-SWP");
  const ethPkrx = await Pool.deploy(weth.target, pkrx.target, "LP ETH-PKRX", "LP-ETH-PKRX");
  const swpPkrx = await Pool.deploy(swp.target, pkrx.target, "LP SWP-PKRX", "LP-SWP-PKRX");

  // wrap 20 ETH and approve all pools
  await weth.deposit({ value: e("20") });
  for (const p of [ethSwp, ethPkrx, swpPkrx]) {
    for (const t of [weth, swp, pkrx]) await t.approve(p.target, ethers.MaxUint256);
  }

  // demo prices: 1 ETH = 2,000 SWP = 800,000 PKRX, so 1 SWP = 400 PKRX
  await ethSwp.addLiquidity(e("10"), e("20000"));
  await ethPkrx.addLiquidity(e("10"), e("8000000"));
  await swpPkrx.addLiquidity(e("20000"), e("8000000"));

  const out = {
    WETH: weth.target, SWP: swp.target, PKRX: pkrx.target,
    ETH_SWP: ethSwp.target, ETH_PKRX: ethPkrx.target, SWP_PKRX: swpPkrx.target,
  };
  fs.writeFileSync("deployments.json", JSON.stringify(out, null, 2));
  console.log("Deployed:", out);
}

main().catch((err) => { console.error(err); process.exitCode = 1; });