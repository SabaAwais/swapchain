const hre = require("hardhat");
const { ethers, network } = hre;
const fs = require("fs");

const sepolia = network.name === "sepolia";

async function main() {
  const e = ethers.parseEther;

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address, ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");

  const weth = await (await ethers.getContractFactory("WETH")).deploy();
  const swp = await (await ethers.getContractFactory("SwapToken")).deploy();
  const pkrx = await (await ethers.getContractFactory("PKRX")).deploy();
  const Pool = await ethers.getContractFactory("SwapChainPool");

  const ethSwp = await Pool.deploy(weth.target, swp.target, "LP ETH-SWP", "LP-ETH-SWP");
  const ethPkrx = await Pool.deploy(weth.target, pkrx.target, "LP ETH-PKRX", "LP-ETH-PKRX");
  const swpPkrx = await Pool.deploy(swp.target, pkrx.target, "LP SWP-PKRX", "LP-SWP-PKRX");

  // wrap ETH and approve all pools
  await (await weth.deposit({ value: e(sepolia ? "0.006" : "20") })).wait();
  for (const p of [ethSwp, ethPkrx, swpPkrx]) {
    for (const t of [weth, swp, pkrx]) {
      await (await t.approve(p.target, ethers.MaxUint256)).wait();
    }
  }

  // prices: 1 ETH = 2,000 SWP = 800,000 PKRX, so 1 SWP = 400 PKRX
  const ethAmt = sepolia ? "0.003" : "10";
  const swpEth = sepolia ? "6" : "20000";
  const pkrEth = sepolia ? "2400" : "8000000";
  const swpAmt = sepolia ? "1000" : "20000";
  const pkrSwp = sepolia ? "400000" : "8000000";

  await (await ethSwp.addLiquidity(e(ethAmt), e(swpEth), { gasLimit: 800000 })).wait();
  await (await ethPkrx.addLiquidity(e(ethAmt), e(pkrEth), { gasLimit: 800000 })).wait();
  await (await swpPkrx.addLiquidity(e(swpAmt), e(pkrSwp), { gasLimit: 800000 })).wait();

  const out = {
    WETH: weth.target, SWP: swp.target, PKRX: pkrx.target,
    ETH_SWP: ethSwp.target, ETH_PKRX: ethPkrx.target, SWP_PKRX: swpPkrx.target,
  };
  fs.writeFileSync(`deployments.${network.name}.json`, JSON.stringify(out, null, 2));
  console.log("Deployed:", out);
}

main().catch((err) => { console.error(err); process.exitCode = 1; });