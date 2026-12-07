import { getMongoDb, stripMongoId } from '../config/db.js';

export const GymInfoModel = {
  collectionName: 'gymInfo',
  schemaFields: ['name', 'tagline', 'address', 'phone', 'email', 'hours'],

  async get() {
    const db = await getMongoDb();
    if (!db) return null;
    const doc = await db.collection('gymInfo').findOne({ _id: 'studio' });
    return doc ? stripMongoId(doc) : null;
  },

  async save(info) {
    const db = await getMongoDb();
    if (!db) return;
    await db.collection('gymInfo').replaceOne(
      { _id: 'studio' },
      { _id: 'studio', ...(info || {}) },
      { upsert: true },
    );
  },

  async seedIfEmpty(seedInfo) {
    const db = await getMongoDb();
    if (!db || !seedInfo) return;
    const existing = await db.collection('gymInfo').findOne({ _id: 'studio' });
    if (!existing) {
      await this.save(seedInfo);
    }
  },
};
