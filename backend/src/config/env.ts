import dotenv from 'dotenv';
import path from 'path';

// Load environment-specific .env file based on NODE_ENV
const envFile = process.env.NODE_ENV
  ? `.env.${process.env.NODE_ENV}`
  : '.env';

dotenv.config({ path: path.resolve(process.cwd(), envFile) });
dotenv.config(); // Also load base .env for fallback

interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  MONGODB_URI: string;
  JWT_SECRET: string;
  RATE_LIMIT_WINDOW: number;
  RATE_LIMIT_MAX: number;
}

const config: EnvConfig = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '4000', 10),
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/expenses_app',
  JWT_SECRET: process.env.JWT_SECRET || 'supersecretvalue',
  RATE_LIMIT_WINDOW: parseInt(process.env.RATE_LIMIT_WINDOW || '60000', 10),
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
};

export default config;




