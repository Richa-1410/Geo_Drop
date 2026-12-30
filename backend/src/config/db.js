import mongoose from "mongoose";

/**
 * Connects to MongoDB Atlas using the MONGODB_URI environment variable.
 * Exits the process with a clear beginner-friendly message if connection fails.
 */
export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.includes("<username>")) {
    console.error(
      "\n[GeoDrop DB Error] Missing or placeholder MONGODB_URI in backend/.env"
    );
    console.error(
      "Please copy backend/.env.example to backend/.env and paste your MongoDB Atlas URI.\n"
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`[GeoDrop DB] Connected to MongoDB Atlas: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[GeoDrop DB Error] Connection failed: ${error.message}`);
    process.exit(1);
  }
}
