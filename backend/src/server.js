'use strict';
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const rateLimit  = require('express-rate-limit');
const path       = require('path');
const { waitForConnection, getDbStatus } = require('./config/db');

const app = express();

const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

const defaultDevOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
  'ionic://localhost',
];

const allowList = new Set([...defaultDevOrigins, ...configuredOrigins]);

function isDynamicAllowedOrigin(origin) {
  if (!origin) return true;
  if (allowList.has(origin)) return true;

  // Allow common local development origins with any port.
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  if (/^https:\/\/localhost(:\d+)?$/i.test(origin)) return true;

  return false;
}

// Security
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (isDynamicAllowedOrigin(origin)) return callback(null, true);
    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500, standardHeaders: true, legacyHeaders: false }));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving for uploads
const uploadsDir = path.join(__dirname, '../../uploads');
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/api/health', (_req, res) => {
  const db = getDbStatus();
  res.json({
    ok: true,
    service: 'OptiFinance API',
    time: new Date().toISOString(),
    db,
  });
});

// Routes
app.use('/api/auth',     require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/sales',    require('./routes/saleRoutes'));
app.use('/api/expenses', require('./routes/expenseRoutes'));
app.use('/api/reports',  require('./routes/reportRoutes'));

// 404
app.use((_req, res) => res.status(404).json({ ok: false, message: 'Route not found.' }));

// Error handler
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({ ok: false, message: err.message || 'Internal server error.' });
});

const PORT = process.env.PORT || 5001;

async function startServer() {
  app.listen(PORT, () => console.log(`\n✅ OptiFinance backend running on port ${PORT}\n   Health: http://localhost:${PORT}/api/health\n`));

  try {
    await waitForConnection({ maxRetries: 10, initialDelayMs: 1000, maxDelayMs: 10000 });
    console.log('[DB] Connected successfully.');
  } catch (err) {
    // Keep API online so frontend receives JSON errors instead of network failures.
    console.error(`[DB] Startup connection failed: ${err.message}. API is running and will retry DB on requests.`);
  }
}

startServer();

module.exports = app;
