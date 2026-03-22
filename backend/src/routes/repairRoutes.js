const express = require("express");
const {
  getRepairDashboard,
  getRepairs,
  updateRepairStatus,
  getRecycling,
  updateRecyclingStatus
} = require("../controllers/repairController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/dashboard", authMiddleware, roleMiddleware("REPAIR", "ADMIN"), getRepairDashboard);
router.get("/repairs", authMiddleware, roleMiddleware("REPAIR", "ADMIN"), getRepairs);
router.patch("/repairs/:id", authMiddleware, roleMiddleware("REPAIR", "ADMIN"), updateRepairStatus);
router.get("/recycling", authMiddleware, roleMiddleware("REPAIR", "ADMIN"), getRecycling);
router.patch("/recycling/:id", authMiddleware, roleMiddleware("REPAIR", "ADMIN"), updateRecyclingStatus);

module.exports = router;
