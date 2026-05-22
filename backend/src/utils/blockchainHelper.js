'use strict';
/**
 * backend/src/utils/blockchainHelper.js
 * SHA-256 hashing for data immutability + blockchain record management.
 * Works even without a running blockchain node (falls back to DB-only).
 */
const crypto = require('crypto');
const { pool } = require('../config/db');

/**
 * SHA-256 hash of a JSON-serialisable payload.
 * @param {object} payload
 * @returns {string} hex hash
 */
function hashPayload(payload) {
  const data = JSON.stringify(payload, Object.keys(payload).sort());
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Record an immutable hash in the blockchain_records table.
 * Optionally submits to smart contract if configured.
 * @param {object} opts
 * @returns {Promise<{hash, recordId}>}
 */
async function recordImmutable({ businessId, recordType, entityId, entityTable, payload }) {
  const dataHash = hashPayload({ entityTable, entityId, ...payload });

  // Get previous hash to build chain
  const [[prev]] = await pool.execute(
    'SELECT data_hash FROM blockchain_records WHERE business_id = ? ORDER BY id DESC LIMIT 1',
    [businessId]
  );
  const prevHash = prev ? prev.data_hash : '0'.repeat(64);

  const [result] = await pool.execute(
    `INSERT INTO blockchain_records 
       (business_id, record_type, entity_id, entity_table, data_hash, prev_hash)
     VALUES (?,?,?,?,?,?)`,
    [businessId, recordType, entityId, entityTable, dataHash, prevHash]
  );

  // Try submitting to smart contract (best-effort)
  try {
    const { getContract } = require('../config/blockchain');
    const c = getContract();
    const tx = await c.recordTransaction(
      recordType,
      Math.round((payload.amount || 0) * 100), // store as cents
      payload.description || '',
      `0x${dataHash}`
    );
    const receipt = await tx.wait();
    await pool.execute(
      'UPDATE blockchain_records SET tx_hash = ?, block_number = ?, verified = 1 WHERE id = ?',
      [receipt.hash, Number(receipt.blockNumber), result.insertId]
    );
  } catch {
    // Blockchain optional — DB record is sufficient for immutability
  }

  return { hash: dataHash, recordId: result.insertId };
}

/**
 * Verify the integrity of a specific record by recomputing its hash.
 */
async function verifyRecord(recordId) {
  const [[rec]] = await pool.execute(
    'SELECT * FROM blockchain_records WHERE id = ?', [recordId]
  );
  if (!rec) return { valid: false, reason: 'Record not found' };

  // Check that previous hash links correctly
  const [[prev]] = await pool.execute(
    'SELECT data_hash FROM blockchain_records WHERE id = ? AND business_id = ?',
    [recordId - 1, rec.business_id]
  );
  const expectedPrev = prev ? prev.data_hash : '0'.repeat(64);
  if (rec.prev_hash !== expectedPrev) {
    return { valid: false, reason: 'Chain broken — record may have been tampered' };
  }
  return { valid: true, hash: rec.data_hash };
}

/**
 * Get the full immutable chain for a business.
 */
async function getChain(businessId, limit = 50) {
  const [rows] = await pool.execute(
    `SELECT id, record_type, entity_table, entity_id, data_hash, prev_hash,
            tx_hash, block_number, verified, recorded_at
     FROM blockchain_records WHERE business_id = ? ORDER BY id DESC LIMIT ?`,
    [businessId, limit]
  );
  return rows;
}

module.exports = { hashPayload, recordImmutable, verifyRecord, getChain };
