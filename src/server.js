require("dotenv").config();

const app = require("./app");
const connectDatabase = require("./config/db");

const port = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error("Could not start FoodBridge API: JWT_SECRET is required");
    process.exitCode = 1;
    return;
  }

  try {
    await connectDatabase();
    app.listen(port, () => console.log(`FoodBridge API listening on port ${port}`));
  } catch (error) {
    console.error("FoodBridge API startup aborted because MongoDB could not be connected:", error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  start();
}

module.exports = start;
