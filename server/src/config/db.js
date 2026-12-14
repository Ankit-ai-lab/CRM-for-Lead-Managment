import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDB() {
  const conn = await mongoose.connect(env.mongoUri, { dbName: env.mongoDbName });
  console.log('MongoDB connected with CRM');
  return conn;
}
