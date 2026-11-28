// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/math/Math.sol";

contract SwapChainPool is ERC20, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable tokenA;
    IERC20 public immutable tokenB;
    uint256 public reserveA;
    uint256 public reserveB;

    // 0.3% fee: trader's input is multiplied by 997/1000
    uint256 public constant FEE_NUMERATOR = 997;
    uint256 public constant FEE_DENOMINATOR = 1000;

    event LiquidityAdded(address indexed provider, uint256 amountA, uint256 amountB, uint256 lpMinted);
    event LiquidityRemoved(address indexed provider, uint256 amountA, uint256 amountB, uint256 lpBurned);
    event Swap(address indexed trader, address tokenIn, uint256 amountIn, address tokenOut, uint256 amountOut);

    constructor(
        address _tokenA,
        address _tokenB,
        string memory lpName,
        string memory lpSymbol
    ) ERC20(lpName, lpSymbol) {
        require(_tokenA != address(0) && _tokenB != address(0), "Zero address");
        require(_tokenA != _tokenB, "Same token");
        tokenA = IERC20(_tokenA);
        tokenB = IERC20(_tokenB);
    }

    // Deposit both tokens, receive LP tokens (your share of the pool)
    function addLiquidity(uint256 amountA, uint256 amountB) external nonReentrant returns (uint256 lp) {
        require(amountA > 0 && amountB > 0, "Amounts must be > 0");
        uint256 supply = totalSupply();

        if (supply == 0) {
            lp = Math.sqrt(amountA * amountB);
        } else {
            lp = Math.min((amountA * supply) / reserveA, (amountB * supply) / reserveB);
        }
        require(lp > 0, "Not enough liquidity minted");

        tokenA.safeTransferFrom(msg.sender, address(this), amountA);
        tokenB.safeTransferFrom(msg.sender, address(this), amountB);
        reserveA += amountA;
        reserveB += amountB;

        _mint(msg.sender, lp);
        emit LiquidityAdded(msg.sender, amountA, amountB, lp);
    }

    // Burn LP tokens, get back your share of both tokens (including fees earned)
    function removeLiquidity(uint256 lpAmount) external nonReentrant returns (uint256 amountA, uint256 amountB) {
        require(lpAmount > 0, "Amount must be > 0");
        uint256 supply = totalSupply();

        amountA = (lpAmount * reserveA) / supply;
        amountB = (lpAmount * reserveB) / supply;
        require(amountA > 0 && amountB > 0, "Nothing to withdraw");

        _burn(msg.sender, lpAmount);
        reserveA -= amountA;
        reserveB -= amountB;

        tokenA.safeTransfer(msg.sender, amountA);
        tokenB.safeTransfer(msg.sender, amountB);
        emit LiquidityRemoved(msg.sender, amountA, amountB, lpAmount);
    }

    // How much you'd receive for amountIn (used for the exchange rate in the UI)
    function getAmountOut(address tokenIn, uint256 amountIn) public view returns (uint256) {
        require(tokenIn == address(tokenA) || tokenIn == address(tokenB), "Invalid token");
        (uint256 rIn, uint256 rOut) = tokenIn == address(tokenA)
            ? (reserveA, reserveB)
            : (reserveB, reserveA);
        require(rIn > 0 && rOut > 0, "No liquidity");

        uint256 amountInWithFee = amountIn * FEE_NUMERATOR;
        return (amountInWithFee * rOut) / (rIn * FEE_DENOMINATOR + amountInWithFee);
    }

    // Swap one token for the other. minAmountOut protects against price moving.
    function swap(address tokenIn, uint256 amountIn, uint256 minAmountOut)
        external
        nonReentrant
        returns (uint256 amountOut)
    {
        require(amountIn > 0, "Amount must be > 0");
        amountOut = getAmountOut(tokenIn, amountIn);
        require(amountOut >= minAmountOut, "Slippage too high");

        bool aIn = tokenIn == address(tokenA);
        (IERC20 tIn, IERC20 tOut) = aIn ? (tokenA, tokenB) : (tokenB, tokenA);

        tIn.safeTransferFrom(msg.sender, address(this), amountIn);
        if (aIn) {
            reserveA += amountIn;
            reserveB -= amountOut;
        } else {
            reserveB += amountIn;
            reserveA -= amountOut;
        }
        tOut.safeTransfer(msg.sender, amountOut);

        emit Swap(msg.sender, tokenIn, amountIn, address(tOut), amountOut);
    }
}