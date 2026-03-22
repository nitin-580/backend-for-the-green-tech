const express = require("express");
const { estimateDevice } = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/estimate-device", authMiddleware, estimateDevice);

module.exports = router;
