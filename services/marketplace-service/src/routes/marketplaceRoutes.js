const express = require('express');
const { getListings, redeemReCoins, createListing } = require('../controllers/marketplaceController');
const { verifyToken, requireRole } = require('../common/middleware/auth');
const router = express.Router();

router.use(verifyToken);

router.get('/listings', getListings);
router.post('/redeem', redeemReCoins);

// Only partners or admins can create listings for refurbished devices
router.post('/listings', requireRole(['REPAIR_PARTNER', 'ADMIN']), createListing);

module.exports = router;
