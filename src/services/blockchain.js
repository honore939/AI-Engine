function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/**
 * blockchain.ts
 * Front-end service that bridges the React app with the BusinessLedger
 * smart contract via ethers.js v6 and MetaMask (or any EIP-1193 wallet).
 */
import { BrowserProvider, Contract, ethers } from 'ethers';
import BusinessLedgerABI from '../contracts/BusinessLedger.json';
import deployment from '../contracts/deployment.json';

// ─── Types ────────────────────────────────────────────────────────────────────

// ─── Internal helpers ─────────────────────────────────────────────────────────

function getProvider() {
  if (!window.ethereum) {
    throw new Error('No Ethereum wallet found. Please install MetaMask.');
  }
  return new BrowserProvider(window.ethereum);
}
function getContractAddress() {
  // Prefer runtime deployment.json written by the deploy script; fall back to env
  var addr = deployment.contractAddress || import.meta.env.VITE_CONTRACT_ADDRESS || '';
  if (!addr) throw new Error('Contract address not set. Run: npm run chain:deploy');
  return addr;
}
function getReadContract(provider) {
  return new Contract(getContractAddress(), BusinessLedgerABI.abi, provider);
}
function getWriteContract(_x) {
  return _getWriteContract.apply(this, arguments);
} // ─── Public API ──────────────────────────────────────────────────────────────
/**
 * Connect MetaMask and return wallet state.
 */
function _getWriteContract() {
  _getWriteContract = _asyncToGenerator(function* (provider) {
    var signer = yield provider.getSigner();
    return new Contract(getContractAddress(), BusinessLedgerABI.abi, signer);
  });
  return _getWriteContract.apply(this, arguments);
}
export function connectWallet() {
  return _connectWallet.apply(this, arguments);
}

/**
 * Disconnect (clear local state — MetaMask itself stays connected).
 */
function _connectWallet() {
  _connectWallet = _asyncToGenerator(function* () {
    var provider = getProvider();
    yield provider.send('eth_requestAccounts', []);
    var signer = yield provider.getSigner();
    var address = yield signer.getAddress();
    var network = yield provider.getNetwork();
    var chainId = Number(network.chainId);
    var networkName = network.name === 'unknown' ? "Chain ".concat(chainId) : network.name;

    // Check if this address is authorized on the contract
    var isAuthorized = false;
    try {
      var contract = getReadContract(provider);
      isAuthorized = yield contract.authorizedRecorders(address);
    } catch (_unused) {
      // Contract not yet deployed — silent
    }
    return {
      connected: true,
      address,
      chainId,
      networkName,
      isAuthorized
    };
  });
  return _connectWallet.apply(this, arguments);
}
export function disconnectWallet() {
  return {
    connected: false,
    address: '',
    chainId: 0,
    networkName: '',
    isAuthorized: false
  };
}

/**
 * Hash a business payload for immutable verification.
 * Uses ethers' solidityPackedKeccak256 so the hash is reproducible on-chain.
 */
export function hashPayload(payload) {
  var json = JSON.stringify(payload, Object.keys(payload).sort());
  return ethers.keccak256(ethers.toUtf8Bytes(json));
}

/**
 * Record a business transaction on the blockchain.
 * @param recordType  "sale" | "purchase" | "expense"
 * @param amountCents Amount multiplied by 100 (no floats on-chain)
 * @param description Human-readable description
 * @param payload     Original JS object — its hash is stored on-chain
 */
export function recordOnChain(_x2, _x3, _x4, _x5) {
  return _recordOnChain.apply(this, arguments);
}

/**
 * Fetch all records from the contract (paginated internally).
 */
function _recordOnChain() {
  _recordOnChain = _asyncToGenerator(function* (recordType, amountCents, description, payload) {
    var provider = getProvider();
    var contract = yield getWriteContract(provider);
    var dataHash = hashPayload(payload);
    var tx = yield contract.recordTransaction(recordType, BigInt(amountCents), description, dataHash);
    var receipt = yield tx.wait();

    // Parse the RecordAdded event to get the on-chain record id
    var recordId = 0n;
    for (var log of receipt.logs) {
      try {
        var parsed = contract.interface.parseLog({
          topics: log.topics,
          data: log.data
        });
        if ((parsed === null || parsed === void 0 ? void 0 : parsed.name) === 'RecordAdded') {
          recordId = parsed.args[0];
          break;
        }
      } catch (_unused2) {/* skip non-matching logs */}
    }
    return {
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      recordId
    };
  });
  return _recordOnChain.apply(this, arguments);
}
export function fetchChainRecords() {
  return _fetchChainRecords.apply(this, arguments);
}

/**
 * Verify that a stored record hash matches a local payload.
 */
function _fetchChainRecords() {
  _fetchChainRecords = _asyncToGenerator(function* () {
    var provider = getProvider();
    var contract = getReadContract(provider);
    var total = yield contract.totalRecords();
    if (total === 0n) return [];
    var PAGE = 50n;
    var all = [];
    for (var from = 0n; from < total; from += PAGE) {
      var page = yield contract.getRecords(from, PAGE);
      all.push(...page);
    }
    return all;
  });
  return _fetchChainRecords.apply(this, arguments);
}
export function verifyRecord(_x6, _x7) {
  return _verifyRecord.apply(this, arguments);
}

/**
 * Get total record count from contract.
 */
function _verifyRecord() {
  _verifyRecord = _asyncToGenerator(function* (index, payload) {
    var provider = getProvider();
    var contract = getReadContract(provider);
    var dataHash = hashPayload(payload);
    return contract.verifyRecord(BigInt(index), dataHash);
  });
  return _verifyRecord.apply(this, arguments);
}
export function getTotalRecords() {
  return _getTotalRecords.apply(this, arguments);
}

/**
 * Returns true if window.ethereum is available.
 */
function _getTotalRecords() {
  _getTotalRecords = _asyncToGenerator(function* () {
    var provider = getProvider();
    var contract = getReadContract(provider);
    var total = yield contract.totalRecords();
    return Number(total);
  });
  return _getTotalRecords.apply(this, arguments);
}
export function isWalletAvailable() {
  return typeof window !== 'undefined' && Boolean(window.ethereum);
}