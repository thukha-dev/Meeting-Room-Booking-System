import mongoose from "mongoose";
import { env } from "./env";

let isConnected = false;

export const connectDb = async (): Promise<void> => {
  if (isConnected) return;

  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DB_NAME,
  });

  isConnected = true;
};

export const disconnectDb = async (): Promise<void> => {
  if (!isConnected) return;

  await mongoose.disconnect();
  isConnected = false;
};

export const getDbHealth = (): { connected: boolean } => ({
  connected: mongoose.connection.readyState === 1,
});
