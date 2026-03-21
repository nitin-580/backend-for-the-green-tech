const express = require('express');
const { getLeaderboard, updateScore, getImpactStats } = require('../controllers/gamificationController');
const { verifyToken, requireRole } = require('../common/middleware/auth');
const router = express.Router();

router.use(verifyToken);

router.get('/leaderboard', getLeaderboard);
router.get('/impact', getImpactStats);

// Score updates could be internal or admin-only
router.post('/score', requireRole(['ADMIN']), updateScore);

module.exports = router;
