import mongoose from "mongoose";
import config from "./config";

const url = config.URL as string;

export default function dbConnection() {
  mongoose.connect(url);

  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error);
    mongoose.connection.close();
    process.exit(1);
  });
  mongoose.connection.once("open", () => {
    console.log("Connected to MongoDB");
  });
}
