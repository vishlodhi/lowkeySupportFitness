import { MongoClient } from 'mongodb';
import { ENV } from './env.js';

let mongoClient = null;
let mongoDbPromise = null;
let mongoWarned = false;

export async function getMongoDb() {
  if (!ENV.MONGODB_URI) return null;
  if (!mongoDbPromise) {
    mongoDbPromise = (async () => {
      mongoClient = new MongoClient(ENV.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      await mongoClient.connect();
      const db = mongoClient.db(ENV.MONGODB_DB);
      console.log(`Connected to MongoDB Atlas database "${ENV.MONGODB_DB}"`);
      return db;
    })().catch((err) => {
      if (!mongoWarned) {
        mongoWarned = true;
        console.warn(`MongoDB Atlas unavailable (${err.message}); using local JSON store fallback.`);
      }
      return null;
    });
  }
  return mongoDbPromise;
}

export function stripMongoId(doc) {
  if (!doc) return doc;
  const copy = { ...doc };
  delete copy._id;
  return copy;
}
