const express = require("express");
const {
  getListings,
  getRewards,
  redeemReward,
  createListing
} = require("../controllers/marketplaceController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/listings", authMiddleware, getListings);
router.get("/rewards", authMiddleware, getRewards);
router.post("/redeem", authMiddleware, redeemReward);
router.post("/listings", authMiddleware, createListing);

module.exports = router;
