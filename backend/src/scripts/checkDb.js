import dotenv from "dotenv";
import mongoose from "mongoose";
import { Capsule } from "../models/Capsule.js";

dotenv.config();

async function verifyAtlasConnection() {
  if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI in backend/.env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const count = await Capsule.countDocuments();
  const indexes = await Capsule.collection.indexes();
  console.log(`Connected to Atlas! Total capsules: ${count}`);
  console.log(
    "Active indexes:",
    indexes.map((idx) => idx.name).join(", ")
  );
  await mongoose.disconnect();
}

verifyAtlasConnection().catch((err) => {
  console.error("Atlas check failed:", err.message);
  process.exit(1);
});
