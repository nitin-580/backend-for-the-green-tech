const express = require('express');
const { getAssignedRepairs, updateRepairStatus } = require('../controllers/repairController');
const { getAssignedRecycling, updateRecyclingImpact } = require('../controllers/recyclingController');
const { verifyToken, requireRole } = require('../common/middleware/auth');
const router = express.Router();

router.use(verifyToken);

// Repair Partner Routes
router.get('/repairs', requireRole(['REPAIR_PARTNER', 'ADMIN']), getAssignedRepairs);
router.patch('/repairs/:id', requireRole(['REPAIR_PARTNER', 'ADMIN']), updateRepairStatus);

// Recycling Center Routes
router.get('/recycling', requireRole(['RECYCLE_CENTER', 'ADMIN']), getAssignedRecycling);
router.patch('/recycling/:id', requireRole(['RECYCLE_CENTER', 'ADMIN']), updateRecyclingImpact);

module.exports = router;
