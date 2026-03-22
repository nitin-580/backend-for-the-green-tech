const express = require("express");
const {
  getCollectorDashboard,
  getAssignedTasks,
  getAllDevices,
  createCollectorTask,
  updateCollectorTaskStatus,
  verifyCollectorTask
} = require("../controllers/collectorController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/dashboard", authMiddleware, roleMiddleware("COLLECTOR", "ADMIN"), getCollectorDashboard);
router.get("/assigned", authMiddleware, roleMiddleware("COLLECTOR", "ADMIN"), getAssignedTasks);
router.get("/all-devices", authMiddleware, roleMiddleware("COLLECTOR", "ADMIN"), getAllDevices);
router.post("/create", authMiddleware, roleMiddleware("COLLECTOR", "ADMIN"), createCollectorTask);
router.patch("/:id/status", authMiddleware, roleMiddleware("COLLECTOR", "ADMIN"), updateCollectorTaskStatus);
router.post("/:id/verify", authMiddleware, roleMiddleware("COLLECTOR", "ADMIN"), verifyCollectorTask);

module.exports = router;
