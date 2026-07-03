import mongoose from 'mongoose';

export let isConnectedToMongo = false;

export const connectDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.log('⚠️  No MONGODB_URI found in environment. Switching to In-Memory Mock Database Fallback Mode.');
    isConnectedToMongo = false;
    return;
  }

  try {
    console.log(`🔌 Attempting to connect to MongoDB at: ${mongoUri.split('@').pop()}`);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s
    });
    isConnectedToMongo = true;
    console.log('✅ Connected to MongoDB database successfully.');
  } catch (error: any) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.log('⚠️  Switching to In-Memory Mock Database Fallback Mode.');
    isConnectedToMongo = false;
  }
};
