import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { pool } from "./config/db.js";
import { AppError, asyncHandler, errorMiddleware } from "./utils/errors.js";
import productsRouter from "./routes/products.js";
import variantsRouter from "./routes/variants.js";
import referenceRouter from "./routes/reference.js";
import reportsRouter from "./routes/reports.js";
import buyersRouter from "./routes/buyers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(__dirname, "../../frontend");

export function createApp() {
  const app = express();

  const rawOrigins = (
    process.env.CORS_ORIGIN ||
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  // Expand localhost <-> 127.0.0.1 loopback equivalents so either host works seamlessly
  const allowedOrigins = new Set(rawOrigins);
  for (const origin of rawOrigins) {
    if (origin.includes("://localhost")) {
      allowedOrigins.add(origin.replace("://localhost", "://127.0.0.1"));
    } else if (origin.includes("://127.0.0.1")) {
      allowedOrigins.add(origin.replace("://127.0.0.1", "://localhost"));
    }
  }

  app.use(express.static(FRONTEND_DIR));

  app.use("/api", (req, res, next) => {
    const corsMiddleware = cors({
      origin(origin, callback) {
        const sameOrigin = `${req.protocol}://${req.get("host")}`;
        if (!origin || origin === sameOrigin || allowedOrigins.has("*") || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(new AppError(403, `Origin ${origin} không được phép truy cập API.`, "CORS_FORBIDDEN"));
      },
    });
    corsMiddleware(req, res, next);
  });

  app.use(express.json({ limit: "1mb" }));

  app.get(
    "/api/health",
    asyncHandler(async (_req, res) => {
      await pool.execute("SELECT 1");
      res.json({ status: "ok", database: "connected" });
    }),
  );

  app.use("/api/reference-data", referenceRouter);
  app.use("/api/products", productsRouter);
  app.use("/api/variants", variantsRouter);
  app.use("/api/reports", reportsRouter);
  app.use("/api/buyers", buyersRouter);

  app.use("/api", (req, _res, next) => {
    next(new AppError(404, `Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}.`, "NOT_FOUND"));
  });

  app.use((req, _res, next) => {
    next(new AppError(404, `Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}.`, "NOT_FOUND"));
  });

  app.use(errorMiddleware);

  return app;
}
