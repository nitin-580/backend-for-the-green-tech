const express = require('express');
const { getProfile, updateProfile, getWallet } = require('../controllers/userController');
const { verifyToken } = require('../common/middleware/auth');
const router = express.Router();

router.use(verifyToken);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/wallet', getWallet);

module.exports = router;
