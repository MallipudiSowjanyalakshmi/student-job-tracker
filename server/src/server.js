import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createApp } from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

try {
  const app = createApp();
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected successfully.');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
} catch (error) {
  console.error('Unable to start server:', error.message);
  process.exitCode = 1;
}
