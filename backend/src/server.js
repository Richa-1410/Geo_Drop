import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { connectDatabase } from "./config/db.js";
import { requestLogger } from "./middleware/logger.js";
import authRoutes from "./routes/authRoutes.js";
import capsuleRoutes from "./routes/capsuleRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const ALLOWED_ORIGIN = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: ALLOWED_ORIGIN,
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
    realtime: true,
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

  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: ALLOWED_ORIGIN,
      credentials: true,
    },
  });

  app.set("io", io);

  io.on("connection", (socket) => {
    console.log(`[GeoDrop Realtime] Client connected: ${socket.id}`);
    socket.on("disconnect", () => {
      console.log(`[GeoDrop Realtime] Client disconnected: ${socket.id}`);
    });
  });

  httpServer.listen(PORT, () => {
    console.log(`[GeoDrop Server] Running at http://localhost:${PORT}`);
  });

  const shutdown = () => {
    console.log("\n[GeoDrop Server] Shutting down gracefully...");
    io.close();
    httpServer.close(() => process.exit(0));
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer();
