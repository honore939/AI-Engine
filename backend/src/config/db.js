'use strict';
const mysql = require('mysql2/promise');

const RETRYABLE_DB_CODES = new Set([
  'PROTOCOL_CONNECTION_LOST',
  'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
  'PROTOCOL_ENQUEUE_AFTER_QUIT',
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'EPIPE',
  'ER_SERVER_SHUTDOWN',
]);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               Number(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'optifinance_db',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  charset:            'utf8mb4',
});

let dbConnected = false;
let lastDbError = null;

const rawExecute = pool.execute.bind(pool);
const rawQuery = pool.query.bind(pool);
const rawGetConnection = pool.getConnection.bind(pool);

function markConnected() {
  dbConnected = true;
  lastDbError = null;
}

function markDisconnected(err) {
  dbConnected = false;
  if (!err) {
    lastDbError = 'Unknown database error';
    return;
  }
  lastDbError = err.message || err.code || String(err);
}

function formatDbError(err) {
  if (!err) return 'Unknown database error';
  return err.message || err.code || String(err);
}

function isRetryableDbError(err) {
  if (!err) return false;
  if (RETRYABLE_DB_CODES.has(err.code)) return true;
  const message = String(err.message || '').toLowerCase();
  return message.includes('closed state') ||
         message.includes('connection is closed') ||
         message.includes('connection lost');
}

async function pingDatabase() {
  const conn = await rawGetConnection();
  try {
    await conn.ping();
    markConnected();
  } finally {
    conn.release();
  }
}

async function waitForConnection(opts = {}) {
  const {
    maxRetries = Number.POSITIVE_INFINITY,
    initialDelayMs = 1000,
    maxDelayMs = 10000,
  } = opts;

  let attempt = 0;
  let delay = initialDelayMs;

  while (attempt <= maxRetries) {
    try {
      await pingDatabase();
      return true;
    } catch (err) {
      attempt += 1;
      markDisconnected(err);
      if (attempt > maxRetries) throw err;
      console.error(`[DB] Connection attempt ${attempt} failed: ${formatDbError(err)}. Retrying in ${delay}ms...`);
      await wait(delay);
      delay = Math.min(delay * 2, maxDelayMs);
    }
  }

  return false;
}

async function withReconnect(operation) {
  try {
    const result = await operation();
    markConnected();
    return result;
  } catch (err) {
    markDisconnected(err);
    if (!isRetryableDbError(err)) throw err;

    await waitForConnection({ maxRetries: 3, initialDelayMs: 500, maxDelayMs: 2000 });
    const result = await operation();
    markConnected();
    return result;
  }
}

pool.execute = (...args) => withReconnect(() => rawExecute(...args));
pool.query = (...args) => withReconnect(() => rawQuery(...args));
pool.getConnection = () => withReconnect(() => rawGetConnection());

function getDbStatus() {
  return {
    connected: dbConnected,
    lastError: lastDbError,
  };
}

pool.on('error', (err) => {
  markDisconnected(err);
  console.error('[DB] Pool error:', err);
});

module.exports = { pool, waitForConnection, getDbStatus };
