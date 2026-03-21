const express = require('express');
const { submitDevice, getDevices, getDeviceById, updateStatus } = require('../controllers/deviceController');
const { verifyToken, requireRole } = require('../common/middleware/auth');
const router = express.Router();

router.use(verifyToken);

router.post('/', submitDevice);
router.get('/', getDevices);
router.get('/:id', getDeviceById);

// Status updates restricted to collectors, partners, or admins
router.patch('/:id/status', requireRole(['COLLECTOR', 'REPAIR_PARTNER', 'RECYCLE_CENTER', 'ADMIN']), updateStatus);

module.exports = router;
