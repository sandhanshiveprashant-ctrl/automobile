import mongoose from 'mongoose';
import env from './env.js';
import logger from '../utils/logger.js';

/** Open the Mongoose connection (called once from index.js). */
const connectDB = async () => {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(env.MONGO_URI);
  logger.info(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDB;
