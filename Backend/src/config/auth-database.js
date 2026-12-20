import { mongodbAdapter } from "@better-auth/mongo-adapter";

import {
  getDatabase,
  getMongoClient,
} from "./database.js";

export const createAuthDatabaseAdapter = () => {
  const database = getDatabase();
  const client = getMongoClient();

  return mongodbAdapter(database, {
    client,
  });
};