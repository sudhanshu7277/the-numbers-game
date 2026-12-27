import mongoose from "mongoose";

let connecting = null;

/** Connects once and reuses the connection, so serverless invocations can share it. */
export const connectDB = async (uri = process.env.MONGODB_URI, dbName = process.env.DB_NAME) => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!uri) throw new Error("MONGODB_URI is not set");
  mongoose.set("strictQuery", true);
  connecting ??= mongoose
    .connect(uri, { ...(dbName ? { dbName } : {}), serverSelectionTimeoutMS: 8000 })
    .finally(() => { connecting = null; });
  await connecting;
  return mongoose.connection;
};
