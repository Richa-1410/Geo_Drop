import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDatabase } from "./config/db.js";
import { requestLogger } from "./middleware/logger.js";
import authRoutes from "./routes/authRoutes.js";
import capsuleRoutes from "./routes/capsuleRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(requestLogger);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "GeoDrop API",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/capsules", capsuleRoutes);

// Fallback 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "API route not found." });
});

async function startServer() {
  await connectDatabase();
  const server = app.listen(PORT, () => {
    console.log(`[GeoDrop Server] Running at http://localhost:${PORT}`);
  });

  const shutdown = () => {
    console.log("\n[GeoDrop Server] Shutting down gracefully...");
    server.close(() => process.exit(0));
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer();
