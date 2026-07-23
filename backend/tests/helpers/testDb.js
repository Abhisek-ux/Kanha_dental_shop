import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;

/**
 * Starts an in-memory MongoDB instance and connects mongoose to it.
 * Call from a `beforeAll` in each integration test file.
 *
 * Note: the first time this runs on a machine, mongodb-memory-server
 * downloads a real mongod binary — this requires outbound internet access
 * to fastdl.mongodb.org. It's cached after the first run.
 */
export const connectTestDB = async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
};

/** Call from an `afterAll` to tear everything down cleanly. */
export const disconnectTestDB = async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
};

/** Call from an `afterEach` (or `beforeEach`) to reset state between tests. */
export const clearTestDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};
