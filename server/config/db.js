import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas.
 * Reads MONGODB_URI from environment variables.
 * Handles missing credentials and connection failures gracefully.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('[DB] MONGODB_URI is not defined in environment variables.');
    console.error('[DB] Set MONGODB_URI in your .env file to connect to MongoDB Atlas.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('[DB] Connected to MongoDB Atlas successfully.');
  } catch (error) {
    // Log the error type without exposing the connection string
    console.error('[DB] Failed to connect to MongoDB Atlas.');
    console.error(`[DB] Error: ${error.message}`);
    process.exit(1);
  }

  mongoose.connection.on('error', (error) => {
    console.error(`[DB] MongoDB connection error: ${error.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB disconnected.');
  });
}

export default connectDB;

