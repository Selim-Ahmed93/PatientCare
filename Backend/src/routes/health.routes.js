import { Router } from "express";
import { getDatabase } from "../config/database.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const database = getDatabase();

    await database.command({ ping: 1 });

    res.status(200).json({
      success: true,
      message: "PatientCare API is healthy",
      data: {
        server: "running",
        database: "connected",
        environment: process.env.NODE_ENV || "development",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;