'use strict';
const router = require('express').Router();
const multer = require('multer');
const path   = require('path');
const ctrl   = require('../controllers/expenseController');
const { authenticate }              = require('../middleware/authMiddleware');
const { requireRole, requireActiveSubscription } = require('../middleware/roleMiddleware');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../../uploads/receipts'),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });
const auth = [authenticate, requireActiveSubscription];

router.get ('/summary',  auth, ctrl.summary);
router.get ('/',         auth, ctrl.list);
router.post('/',         auth, upload.single('receipt'), ctrl.create);
router.put ('/:id',      [...auth, requireRole('admin','manager')], ctrl.update);
router.delete('/:id',   [...auth, requireRole('admin')], ctrl.remove);

module.exports = router;
