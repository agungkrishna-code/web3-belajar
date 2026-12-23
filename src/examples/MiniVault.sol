// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract MiniVault is Ownable, Pausable, ReentrancyGuard {
    mapping(address => uint256) public balanceOf;
    uint256 public totalDeposits;

    error ZeroAmount();
    error InsufficientBalance();
    error TransferFailed();

    event Deposited(address indexed akun, uint256 jumlah);
    event Withdrawn(address indexed akun, uint256 jumlah);

    constructor() Ownable(msg.sender) {}

    // ETH yang dikirim langsung adalah donasi dan tidak bisa ditarik kembali.
    receive() external payable {}

    function deposit() external payable whenNotPaused {
        if (msg.value == 0) revert ZeroAmount();
        balanceOf[msg.sender] += msg.value;
        totalDeposits += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw(uint256 jumlah) external nonReentrant whenNotPaused {
        if (jumlah == 0) revert ZeroAmount();
        uint256 saldo = balanceOf[msg.sender];
        if (jumlah > saldo) revert InsufficientBalance();

        balanceOf[msg.sender] = saldo - jumlah;
        totalDeposits -= jumlah;
        (bool ok,) = msg.sender.call{value: jumlah}("");
        if (!ok) revert TransferFailed();
        emit Withdrawn(msg.sender, jumlah);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}
