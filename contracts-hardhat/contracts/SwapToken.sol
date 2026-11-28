// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract SwapToken is ERC20 {
    constructor() ERC20("SwapChain Token", "SWP") {
        _mint(msg.sender, 1_000_000 * 10 ** decimals());
    }

    // test-only: anyone can get 1000 SWP
    function faucet() external {
        _mint(msg.sender, 1000 * 10 ** decimals());
    }
}