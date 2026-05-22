// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title BusinessLedger
/// @notice Immutable on-chain ledger for business transactions.
///         Records a SHA-256 hash of each business record so that
///         off-chain data integrity can be proven at any time.
contract BusinessLedger {
    // ─── Data structures ──────────────────────────────────────────────────

    struct Record {
        uint256 id;
        string  recordType;   // "sale" | "purchase" | "expense"
        uint256 amount;       // amount × 100 (cents) to avoid floats
        string  description;
        address recordedBy;
        uint256 timestamp;    // block.timestamp
        bytes32 dataHash;     // keccak256 / sha256 of original JSON payload
    }

    // ─── State ────────────────────────────────────────────────────────────

    Record[]  private _records;
    address   public  owner;
    uint256   public  totalRecords;
    mapping(address => bool) public authorizedRecorders;

    // ─── Events ───────────────────────────────────────────────────────────

    event RecordAdded(
        uint256 indexed id,
        string  recordType,
        uint256 amount,
        bytes32 indexed dataHash,
        address indexed recordedBy,
        uint256 timestamp
    );
    event RecorderAuthorized(address indexed recorder);
    event RecorderRevoked(address indexed recorder);

    // ─── Modifiers ────────────────────────────────────────────────────────

    modifier onlyOwner() {
        require(msg.sender == owner, "BusinessLedger: caller is not owner");
        _;
    }

    modifier onlyAuthorized() {
        require(authorizedRecorders[msg.sender], "BusinessLedger: not authorized");
        _;
    }

    // ─── Constructor ──────────────────────────────────────────────────────

    constructor() {
        owner = msg.sender;
        authorizedRecorders[msg.sender] = true;
    }

    // ─── Write functions ──────────────────────────────────────────────────

    /// @notice Record an immutable business transaction.
    /// @param recordType  "sale" | "purchase" | "expense"
    /// @param amount      Amount in cents (multiply by 100 before calling)
    /// @param description Human-readable description
    /// @param dataHash    keccak256 hash of the original JSON payload
    /// @return id         Index of the stored record
    function recordTransaction(
        string  calldata recordType,
        uint256 amount,
        string  calldata description,
        bytes32 dataHash
    ) external onlyAuthorized returns (uint256 id) {
        id = totalRecords;
        _records.push(Record({
            id:          id,
            recordType:  recordType,
            amount:      amount,
            description: description,
            recordedBy:  msg.sender,
            timestamp:   block.timestamp,
            dataHash:    dataHash
        }));
        totalRecords++;
        emit RecordAdded(id, recordType, amount, dataHash, msg.sender, block.timestamp);
    }

    /// @notice Grant recording rights to an address.
    function authorizeRecorder(address recorder) external onlyOwner {
        authorizedRecorders[recorder] = true;
        emit RecorderAuthorized(recorder);
    }

    /// @notice Revoke recording rights (owner cannot revoke themselves).
    function revokeRecorder(address recorder) external onlyOwner {
        require(recorder != owner, "BusinessLedger: cannot revoke owner");
        authorizedRecorders[recorder] = false;
        emit RecorderRevoked(recorder);
    }

    // ─── Read functions ───────────────────────────────────────────────────

    /// @notice Fetch a single record by index.
    function getRecord(uint256 index) external view returns (Record memory) {
        require(index < totalRecords, "BusinessLedger: index out of bounds");
        return _records[index];
    }

    /// @notice Fetch a page of records.
    /// @param from  Start index (inclusive)
    /// @param count Maximum number of records to return
    function getRecords(uint256 from, uint256 count)
        external
        view
        returns (Record[] memory result)
    {
        require(from < totalRecords, "BusinessLedger: start out of bounds");
        uint256 end = from + count;
        if (end > totalRecords) end = totalRecords;
        result = new Record[](end - from);
        for (uint256 i = from; i < end; i++) {
            result[i - from] = _records[i];
        }
    }

    /// @notice Verify that a record's stored hash matches a provided hash.
    function verifyRecord(uint256 index, bytes32 dataHash)
        external
        view
        returns (bool)
    {
        require(index < totalRecords, "BusinessLedger: index out of bounds");
        return _records[index].dataHash == dataHash;
    }
}
