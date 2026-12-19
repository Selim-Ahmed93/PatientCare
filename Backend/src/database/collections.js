import { getDatabase } from "../config/database.js";
import { COLLECTIONS } from "./collection-names.js";

const COLLECTION_NAMES = Object.values(COLLECTIONS);

export const initializeCollections = async () => {
  const db = getDatabase();

  const existingCollections = await db
    .listCollections({}, { nameOnly: true })
    .toArray();

  const existingNames = new Set(
    existingCollections.map((collection) => collection.name)
  );

  for (const collectionName of COLLECTION_NAMES) {
    if (!existingNames.has(collectionName)) {
      await db.createCollection(collectionName);
      console.log(`Collection created: ${collectionName}`);
    } else {
      console.log(`Collection already exists: ${collectionName}`);
    }
  }

  console.log("PatientCare collections initialized successfully.");
};