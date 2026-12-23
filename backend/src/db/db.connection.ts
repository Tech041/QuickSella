import mongoose from "mongoose";
import config from "../../config/default";
import ErrorHandler from "../common/errorHandler";

const MONGO_URI = config.dbUri;

let isConnected: boolean = false;

export const connectDB = async (): Promise<void> => {
  if (isConnected) return;
  try {
    await mongoose.connect(MONGO_URI, {
      dbName: "PharmaFlow", // DB name
    });
    isConnected = true;
    console.log("MongoDB connected successfully");
  } catch (error: any) {
    console.error("MongoDB connection error:", error);
    new ErrorHandler(500, "Internal server error");
    process.exit(1); // exit process if connection fails
  }
};
