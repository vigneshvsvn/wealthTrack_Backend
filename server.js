const os = require("os");

const app = require("./src/app");
const connectDB = require("./src/config/db.config");
const env = require("./src/config/env.config");

const logger = require("./src/utils/logger");

logger.info("Application Started");
logger.error("Sample Error Message");

(async () => {
  try {
    await connectDB();
    const server = app.listen(env.PORT, () => {
      console.log(`
====================================================
🚀 WealthTrack API Started Successfully
====================================================
📦 Application : WealthTrack API
🌎 Environment : ${env.NODE_ENV}
🖥️ Hostname    : ${os.hostname()}
🔌 Port        : ${env.PORT}
🕒 Started At  : ${new Date().toLocaleString()}
====================================================
`);
    });

    process.on("SIGINT", () => {
      console.log("\n⚠️ Shutting down server...");
      server.close(() => {
        console.log("✅ Server stopped");
        process.exit(0);
      });
    });
  } catch (error) {
    console.error("❌ Application Startup Failed");
    console.error(error.message);
    process.exit(1);
  }
})();
