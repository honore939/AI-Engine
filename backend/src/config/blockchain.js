'use strict';
/**
 * backend/src/config/blockchain.js
 * Ethers.js v6 provider + wallet setup for server-side blockchain operations.
 */
let provider = null;
let wallet   = null;
let contract  = null;

function getProvider() {
  if (!provider) {
    const { JsonRpcProvider } = require('ethers');
    const rpcUrl = process.env.RPC_URL || 'http://127.0.0.1:8545';
    provider = new JsonRpcProvider(rpcUrl);
  }
  return provider;
}

function getWallet() {
  if (!wallet) {
    const { Wallet } = require('ethers');
    const pk = process.env.SERVER_PRIVATE_KEY;
    if (!pk) throw new Error('SERVER_PRIVATE_KEY not set in .env');
    wallet = new Wallet(pk, getProvider());
  }
  return wallet;
}

function getContract() {
  if (!contract) {
    const { Contract } = require('ethers');
    const address = process.env.CONTRACT_ADDRESS;
    const abi     = require('../../contracts/abi.json');
    if (!address || !abi) throw new Error('CONTRACT_ADDRESS or ABI missing');
    contract = new Contract(address, abi, getWallet());
  }
  return contract;
}

module.exports = { getProvider, getWallet, getContract };
