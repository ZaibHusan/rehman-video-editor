import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { hosted } from './runtime.js';

let memoryServer = null;
const SNAPSHOT_PATH = path.resolve(process.cwd(), '.local-db-snapshot.json');

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: hosted ? 8000 : 3000, maxPoolSize: 5, maxIdleTimeMS: 30000 });
    console.log('[DB] Connected to MongoDB:', mongoose.connection.host);
    return { usingMemoryFallback: false };
  } catch (err) {
    const isLocalUri = /^mongodb:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(uri || '');
    if (hosted || !isLocalUri) throw err;

    console.warn('[DB] Local mongod not running on 27017 — starting embedded MongoDB instance...');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri('rehman_portfolio');
    await mongoose.connect(memUri);
    console.log('[DB] Connected to embedded local MongoDB');
    return { usingMemoryFallback: true };
  }
}

export async function restoreSnapshotIfAvailable(models) {
  if (!memoryServer) return false;
  try {
    const raw = await fs.readFile(SNAPSHOT_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    for (const [key, Model] of Object.entries(models)) {
      if (Array.isArray(parsed[key]) && parsed[key].length > 0) {
        const count = await Model.countDocuments();
        if (count === 0) {
          await Model.insertMany(parsed[key]);
        }
      }
    }
    return true;
  } catch {
    return false;
  }
}

export async function persistLocalSnapshot(models) {
  if (!memoryServer) return;
  try {
    const payload = {};
    for (const [key, Model] of Object.entries(models)) {
      payload[key] = await Model.find().lean();
    }
    await fs.writeFile(SNAPSHOT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  } catch (err) {
    console.warn('[DB] Snapshot save skipped:', err.message);
  }
}
