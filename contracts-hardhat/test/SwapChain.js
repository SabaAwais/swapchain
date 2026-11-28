const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SwapChainPool", function () {
  let owner, user, swp, pkrx, pool;
  const e = (n) => ethers.parseEther(n.toString());

  beforeEach(async () => {
    [owner, user] = await ethers.getSigners();
    swp = await (await ethers.getContractFactory("SwapToken")).deploy();
    pkrx = await (await ethers.getContractFactory("PKRX")).deploy();
    const Pool = await ethers.getContractFactory("SwapChainPool");
    pool = await Pool.deploy(swp.target, pkrx.target, "LP SWP-PKRX", "LP-SWP-PKRX");
    await swp.approve(pool.target, ethers.MaxUint256);
    await pkrx.approve(pool.target, ethers.MaxUint256);
    await pool.addLiquidity(e(1000), e(100000));
  });

  it("adds liquidity and mints LP tokens", async () => {
    expect(await pool.reserveA()).to.equal(e(1000));
    expect(await pool.reserveB()).to.equal(e(100000));
    expect(await pool.balanceOf(owner.address)).to.be.gt(0);
  });

  it("swaps and applies the 0.3% fee", async () => {
    const expected = await pool.getAmountOut(swp.target, e(10));
    const before = await pkrx.balanceOf(owner.address);
    await pool.swap(swp.target, e(10), 0);
    const after = await pkrx.balanceOf(owner.address);
    expect(after - before).to.equal(expected);
    // without fee you would get more
    const noFee = (e(10) * e(100000)) / (e(1000) + e(10));
    expect(expected).to.be.lt(noFee);
  });

  it("k grows after a swap (fees stay in pool)", async () => {
    const kBefore = (await pool.reserveA()) * (await pool.reserveB());
    await pool.swap(swp.target, e(10), 0);
    const kAfter = (await pool.reserveA()) * (await pool.reserveB());
    expect(kAfter).to.be.gt(kBefore);
  });

  it("reverts when slippage is too high", async () => {
    await expect(pool.swap(swp.target, e(10), e(999999))).to.be.revertedWith("Slippage too high");
  });

  it("reverts when user has no tokens", async () => {
    await expect(pool.connect(user).swap(swp.target, e(10), 0)).to.be.reverted;
  });

  it("removes liquidity", async () => {
    await pool.swap(swp.target, e(10), 0);
    const lp = await pool.balanceOf(owner.address);
    await pool.removeLiquidity(lp);
    expect(await pool.reserveA()).to.equal(0);
    expect(await pool.reserveB()).to.equal(0);
  });

  it("reverts swap on an empty pool", async () => {
    const Pool = await ethers.getContractFactory("SwapChainPool");
    const empty = await Pool.deploy(swp.target, pkrx.target, "LP2", "LP2");
    await expect(empty.getAmountOut(swp.target, e(1))).to.be.revertedWith("No liquidity");
  });
});