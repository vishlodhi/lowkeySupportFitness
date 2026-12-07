import { getMongoDb, stripMongoId } from '../config/db.js';

export function createCollectionModel(collectionName, schemaFields) {
  return {
    collectionName,
    schemaFields,

    async findAll() {
      const db = await getMongoDb();
      if (!db) return null;
      const docs = await db.collection(collectionName).find({}).toArray();
      return docs.map(stripMongoId);
    },

    async replaceAll(items) {
      const db = await getMongoDb();
      if (!db) return;
      const col = db.collection(collectionName);
      await col.deleteMany({});
      if (items.length > 0) {
        await col.insertMany(items.map((item) => ({ ...item })));
      }
    },

    async seedIfEmpty(seedItems) {
      const db = await getMongoDb();
      if (!db || !Array.isArray(seedItems) || seedItems.length === 0) return;
      const col = db.collection(collectionName);
      const count = await col.countDocuments();
      if (count === 0) {
        await col.insertMany(seedItems.map((item) => ({ ...item })));
      }
    },
  };
}
