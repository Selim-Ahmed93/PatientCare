import { MongoClient } from "mongodb";
import { env } from "./env.js";

let client;
let database;

export const connectDatabase = async () => {
  try {
    client = new MongoClient(env.MONGODB_URI);

    await client.connect();

    database = client.db(env.DB_NAME);

    await database.command({ ping: 1 });

    console.log(`MongoDB connected: ${env.DB_NAME}`);

    return database;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

export const getDatabase = () => {
  if (!database) {
    throw new Error("Database is not connected.");
  }

  return database;
};

export const closeDatabase = async () => {
  if (client) {
    await client.close();
    console.log("MongoDB connection closed.");
  }
};