// Connects to MongoDB Atlas. Safe to call many times: it reuses one connection.
import dns from 'dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// Next.js reloads files in dev mode, so we keep the connection on `global`
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Add it to your .env.local file.');
  }
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, { bufferCommands: false, serverSelectionTimeoutMS: 8000 })
      .then((m) => m);
  }
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null; // allow a retry next time
    throw e;
  }
  return cached.conn;
}
