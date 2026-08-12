// Must be the first import: env vars need to be loaded before app.js
// (and its cors() config) is evaluated, since ESM hoists all imports
// above any of this file's own top-level statements.
import "./config/loadEnv.js";

// Override DNS to fix MongoDB Atlas SRV record resolution
import { setServers } from "node:dns";
setServers(["8.8.8.8", "1.1.1.1"]);

import app from "./app.js";
import connectDB from "./config/db.js";
import { startTaskReminderScheduler } from "./services/taskReminderService.js";

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
  startTaskReminderScheduler();

  const shutdown = async (signal) => {
    console.log(`${signal} received; shutting down gracefully`);
    server.close(async () => {
      const mongoose = await import("mongoose");
      await mongoose.default.disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}).catch((err) => {
  console.error("Failed to connect to database:", err.message);
  process.exit(1);
});
