const express = require('express');
const { sendNotification } = require('../controllers/notificationController');
const { verifyToken, requireRole } = require('../common/middleware/auth');
const router = express.Router();

router.use(verifyToken);
router.post('/dispatch', requireRole(['ADMIN']), sendNotification);

module.exports = router;
