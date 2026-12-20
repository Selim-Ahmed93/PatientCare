import { env } from "./config/env.js";

import {
  connectDatabase,
  closeDatabase,
} from "./config/database.js";

import { initializeCollections } from "./database/collections.js";
import { createDatabaseIndexes } from "./database/indexes.js";

import { createAuth } from "./config/auth.js";
import { createApp } from "./app.js";

let server;
let isShuttingDown = false;

const startServer = async () => {
  try {
    // Step 1: Connect MongoDB
    await connectDatabase();

    // Step 2: Initialize application collections
    await initializeCollections();

    // Step 3: Create application indexes
    await createDatabaseIndexes();

    // Step 4: Initialize BetterAuth
    const auth = createAuth();

    // Step 5: Create Express application
    const app = createApp(auth);

    // Step 6: Start Express server
    server = app.listen(env.PORT, () => {
      console.log("----------------------------------");
      console.log("PatientCare Backend Started");
      console.log(`Port: ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log("Database: Connected");
      console.log("Collections: Initialized");
      console.log("Indexes: Initialized");
      console.log("BetterAuth: Initialized");
      console.log("Express: Ready");
      console.log("----------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error);

    await closeDatabase().catch(() => {});

    process.exit(1);
  }
};

const shutdown = async (signal) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  if (server) {
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  } else {
    await closeDatabase();
    process.exit(0);
  }
};

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

startServer();