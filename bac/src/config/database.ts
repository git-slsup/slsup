import mongoose from 'mongoose';
import logger from '../utils/logger';
import { env } from './env';
import dns from 'dns';

// Set DNS servers to Google's Public DNS to resolve SRV records on Windows
if (process.platform === 'win32') {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
}

export const connectDB = async (): Promise<void> => {
    try {
        const conn = await mongoose.connect(env.MONGO_URI);
        logger.info(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        logger.error('Error connecting to MongoDB:', error);
        process.exit(1);
    }
};
