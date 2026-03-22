const express = require("express");
const {
  getLeaderboard,
  getImpact,
  updateScore
} = require("../controllers/gamificationController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/leaderboard", authMiddleware, getLeaderboard);
router.get("/impact", authMiddleware, getImpact);
router.post("/score", authMiddleware, updateScore);

module.exports = router;
