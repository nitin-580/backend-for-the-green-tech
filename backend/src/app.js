const express = require("express");
const cors = require("cors");
const path = require("path");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
const deviceRoutes = require("./routes/deviceRoutes");
const collectorRoutes = require("./routes/collectorRoutes");
const repairRoutes = require("./routes/repairRoutes");
const gamificationRoutes = require("./routes/gamificationRoutes");
const marketplaceRoutes = require("./routes/marketplaceRoutes");
const aiRoutes = require("./routes/aiRoutes");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.json({
    success: true,
    data: {
      message: "Device Punar.io backend running"
    }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/collector", collectorRoutes);
app.use("/api/repair", repairRoutes);
app.use("/api/gamification", gamificationRoutes);
app.use("/api/marketplace", marketplaceRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
