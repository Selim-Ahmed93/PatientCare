import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { toNodeHandler } from "better-auth/node";

import { env } from "./config/env.js";
import healthRoutes from "./routes/health.routes.js";
import { notFoundHandler } from "./middlewares/not-found.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import createAuthRoutes from "./routes/auth.routes.js";

export const createApp = (auth) => {
  const app = express();

  // Security
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    })
  );

  // Request logging
  if (env.NODE_ENV === "development") {
    app.use(morgan("dev"));
  }

  // BetterAuth handler (must be before body parsers)
  app.all("/api/auth/*splat", toNodeHandler(auth));

  // Body parsers for application APIs
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // Root route
  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to PatientCare API",
    });
  });

  // Health route
  app.use("/api/v1/health", healthRoutes);

  // Authentication and user routes
app.use("/api/v1/auth", createAuthRoutes(auth));

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};