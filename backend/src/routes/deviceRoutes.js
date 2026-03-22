const express = require("express");
const {
  createDevice,
  checkDeviceNameMatch,
  getDeviceReport,
  getDevices,
  getDeviceById,
  updateDeviceStatus
} = require("../controllers/deviceController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("USER"),
  upload.fields([
    { name: "deviceImage", maxCount: 1 },
    { name: "purchaseProof", maxCount: 1 }
  ]),
  createDevice
);
router.get("/", authMiddleware, getDevices);
router.get("/:id/report", authMiddleware, getDeviceReport);
router.get("/:id", authMiddleware, getDeviceById);
router.post("/:id/name-check", authMiddleware, checkDeviceNameMatch);
router.patch("/:id/status", authMiddleware, roleMiddleware("COLLECTOR", "REPAIR", "ADMIN"), updateDeviceStatus);

module.exports = router;
