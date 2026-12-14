import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  // Repoint env at the in-memory server. env.js already read the placeholder
  // URI, but nothing in the app connects from app.js — tests connect here.
  process.env.MONGO_URI = uri;
  await mongoose.connect(uri, { dbName: "test_crm" });
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});
