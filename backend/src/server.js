require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const seedDefaults = require("./utils/seedDefaults");

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();
    await seedDefaults();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed", error.message);
    process.exit(1);
  }
};

startServer();
