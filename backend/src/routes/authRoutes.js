'use strict';
const router  = require('express').Router();
const multer  = require('multer');
const path    = require('path');
const ctrl    = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

const avatarStorage = multer.diskStorage({
  destination: path.join(__dirname, '../../../uploads/avatars'),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g,'-')}`),
});
const upload = multer({ storage: avatarStorage, limits: { fileSize: 2 * 1024 * 1024 } });

router.post('/register',          upload.single('avatar'), ctrl.register);
router.post('/verify-code',       ctrl.verifyCode);
router.post('/login',             ctrl.login);
router.get ('/me',                authenticate, ctrl.me);
router.post('/logout',            authenticate, ctrl.logout);
router.post('/forgot-password',   ctrl.forgotPassword);
router.get ('/reset-password/:token', ctrl.validateResetToken);
router.post('/reset-password',    ctrl.resetPassword);
router.post('/change-password',   authenticate, ctrl.changePassword);
router.put ('/profile',           authenticate, upload.single('avatar'), ctrl.updateProfile);

module.exports = router;
