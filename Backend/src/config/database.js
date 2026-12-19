import { MongoClient } from "mongodb";
import { env } from "./env.js";

let client = null;
let database = null;
let connectionPromise = null;

const mongoOptions = {
  maxPoolSize: 20,
  minPoolSize: 2,
  maxIdleTimeMS: 60000,
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,
};

export const connectDatabase = async () => {
  if (database) {
    return database;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    try {
      client = new MongoClient(env.MONGODB_URI, mongoOptions);

      await client.connect();

      database = client.db(env.DB_NAME);

      await database.command({ ping: 1 });

      console.log(`MongoDB connected: ${env.DB_NAME}`);

      return database;
    } catch (error) {
      console.error("MongoDB connection failed:", error.message);

      if (client) {
        await client.close().catch(() => {});
      }

      client = null;
      database = null;

      throw error;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
};

export const getDatabase = () => {
  if (!database) {
    throw new Error("Database is not connected.");
  }

  return database;
};

// Provides the existing MongoDB client to BetterAuth.
export const getMongoClient = () => {
  if (!client) {
    throw new Error("MongoDB client is not connected.");
  }

  return client;
};

export const closeDatabase = async () => {
  if (connectionPromise) {
    await connectionPromise.catch(() => {});
  }

  if (client) {
    await client.close();

    client = null;
    database = null;

    console.log("MongoDB connection closed.");
  }
};