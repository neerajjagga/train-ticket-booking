import mongoose from 'mongoose';

export async function connectDB(uri) {
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error(
      'Check that your MongoDB instance is running and that MONGO_URI in server/.env is correct. ' +
        'For Atlas, make sure your current IP is on the Network Access allowlist.'
    );
    process.exit(1);
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
