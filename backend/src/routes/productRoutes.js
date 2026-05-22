'use strict';
const router = require('express').Router();
const multer = require('multer');
const path   = require('path');
const ctrl   = require('../controllers/productController');
const { authenticate }              = require('../middleware/authMiddleware');
const { requireRole, requireActiveSubscription } = require('../middleware/roleMiddleware');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../../uploads/products'),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const auth = [authenticate, requireActiveSubscription];

router.get ('/low-stock',   auth, ctrl.lowStock);
router.get ('/',            auth, ctrl.list);
router.get ('/:id',         auth, ctrl.get);
router.post('/',            [...auth, requireRole('admin','manager')], upload.single('image'), ctrl.create);
router.put ('/:id',         [...auth, requireRole('admin','manager')], upload.single('image'), ctrl.update);
router.delete('/:id',       [...auth, requireRole('admin','manager')], ctrl.remove);
router.put ('/:id/price-rule', [...auth, requireRole('admin')], ctrl.setPriceRule);

module.exports = router;
