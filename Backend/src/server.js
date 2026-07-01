// Must be the first import: env vars need to be loaded before app.js
// (and its cors() config) is evaluated, since ESM hoists all imports
// above any of this file's own top-level statements.
import "./config/loadEnv.js";

// Override DNS to fix MongoDB Atlas SRV record resolution
import { setServers } from "node:dns";
setServers(["8.8.8.8", "1.1.1.1"]);

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error("Failed to connect to database:", err.message);
  process.exit(1);
});
