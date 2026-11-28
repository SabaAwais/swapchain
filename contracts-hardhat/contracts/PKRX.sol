// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract PKRX is ERC20 {
    constructor() ERC20("Mock Pakistani Rupee", "PKRX") {
        _mint(msg.sender, 100_000_000 * 10 ** decimals());
    }

    // test-only: anyone can get 100,000 PKRX
    function faucet() external {
        _mint(msg.sender, 100_000 * 10 ** decimals());
    }
}