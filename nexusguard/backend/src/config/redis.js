import { createClient } from 'redis';

const client = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

client.on('error', (err) => console.error('Redis Client Error:', err));
client.on('connect', () => console.log('✅ Connected to Redis'));

let isConnected = false;

export const connectRedis = async () => {
  if (!isConnected) {
    try {
      await client.connect();
      isConnected = true;
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
    }
  }
};

export const getRedisClient = () => client;

export default client;
