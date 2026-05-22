'use strict';
const router = require('express').Router();
const ctrl   = require('../controllers/saleController');
const { authenticate }              = require('../middleware/authMiddleware');
const { requireRole, requireActiveSubscription } = require('../middleware/roleMiddleware');

const auth = [authenticate, requireActiveSubscription];

router.get ('/summary',  auth, ctrl.salesSummary);
router.get ('/',         auth, ctrl.listSales);
router.get ('/:id',      auth, ctrl.getSale);
router.post('/',         auth, ctrl.createSale);
router.post('/sync',     auth, ctrl.syncOfflineSales);
router.delete('/:saleId/items/:itemId', [...auth, requireRole('admin', 'manager')], ctrl.deleteSaleItem);

module.exports = router;
