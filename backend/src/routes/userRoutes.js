const express = require("express");
const {
  getProfile,
  updateProfile,
  getWallet,
  getUserDashboard
} = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);
router.get("/wallet", authMiddleware, getWallet);
router.get("/dashboard", authMiddleware, getUserDashboard);

module.exports = router;
