const express = require('express');
const { getAssignedPickups, updatePickupStatus, createPickupRequest } = require('../controllers/collectorController');
const { verifyToken, requireRole } = require('../common/middleware/auth');
const router = express.Router();

router.use(verifyToken);

// Admin or System can create pickup requests
router.post('/', requireRole(['ADMIN']), createPickupRequest);

// Collectors can see and update their assigned pickups
router.get('/assigned', requireRole(['COLLECTOR', 'ADMIN']), getAssignedPickups);
router.patch('/:id/status', requireRole(['COLLECTOR', 'ADMIN']), updatePickupStatus);

module.exports = router;
