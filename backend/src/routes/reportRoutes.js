'use strict';
const router = require('express').Router();
const ctrl   = require('../controllers/reportController');
const { authenticate }              = require('../middleware/authMiddleware');
const { requireRole, requireActiveSubscription } = require('../middleware/roleMiddleware');

const auth = [authenticate, requireActiveSubscription];

// Dashboard - Available to all authenticated users
router.get('/dashboard', auth, ctrl.getDashboard);

// Advanced analytics - Manager/Admin only
router.get('/ai-analysis', [...auth, requireRole('admin', 'manager')], ctrl.getAiAnalysis);
router.get('/income-statement', [...auth, requireRole('admin', 'manager')], ctrl.getIncomeStatement);
router.get('/profit-loss', [...auth, requireRole('admin', 'manager')], ctrl.getProfitLossReport);
router.get('/product-profit', [...auth, requireRole('admin', 'manager')], ctrl.getProductProfitAnalysis);
router.get('/monthly-comparison', [...auth, requireRole('admin', 'manager')], ctrl.getMonthlyComparison);

// Blockchain/Compliance - Admin only
router.get('/blockchain-audit', [...auth, requireRole('admin')], ctrl.getBlockchainAudit);

// Report distribution - Admin only
router.post('/send-whatsapp', [...auth, requireRole('admin')], ctrl.sendWhatsAppReport);

module.exports = router;
