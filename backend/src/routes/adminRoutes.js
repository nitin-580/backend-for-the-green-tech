const express = require("express");
const { getAdminDashboard, getBlockchainLogs } = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/dashboard", authMiddleware, roleMiddleware("ADMIN"), getAdminDashboard);
router.get("/blockchain-logs", authMiddleware, roleMiddleware("ADMIN"), getBlockchainLogs);

module.exports = router;
