import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import authRoutes from "./routes/authRoutes.js";
import campaignRoutes from "./routes/campaignRoutes.js";
import donationRoutes from "./routes/donationRoutes.js";
import shortageRoutes from "./routes/shortageRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import organisationRoutes from "./routes/organisationRoutes.js";

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// SameSite cookies are the primary CSRF control; this additionally rejects
// browser mutations originating outside the configured frontend origin.
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  if (origin && origin !== process.env.FRONTEND_URL) {
    return res.status(403).json({ success: false, message: "Invalid request origin" });
  }
  next();
});
app.use(helmet());
app.use(morgan("dev"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/shortages", shortageRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/organisations", organisationRoutes);

// Readiness check: only report healthy when MongoDB can answer a ping.
app.get(["/", "/health"], async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) throw new Error("Database is disconnected");
    await mongoose.connection.db.admin().ping();
    res.json({ success: true, api: "up", database: "up" });
  } catch {
    res.status(503).json({ success: false, api: "up", database: "down" });
  }
});

export default app;
