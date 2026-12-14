import mongoose from "mongoose";

export async function connectDB() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("MONGO_URI is not set (see server/.env.example)");

    await mongoose.connect(uri);

    console.log("✅ great :) :) :) connected successfully");
  } catch (error) {
    console.log("❌ pity :( :( :( connection failed", error);
  }
}
