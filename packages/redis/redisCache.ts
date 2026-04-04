import { redisClient } from "./redisClient";

export async function setCache(key: string, value: any, ttlSeconds?: number) {
    try {
        if (ttlSeconds) {
            await redisClient.set(key, JSON.stringify(value), "EX", ttlSeconds);
        } else {
            await redisClient.set(key, JSON.stringify(value));
        }
    } catch (error) {
        console.error("Error setting cache in Redis:", error);
        throw error;
    }
}

export async function getCache(key: string) {
    try {
        const value = await redisClient.get(key);
        return value ? JSON.parse(value) : null;
    } catch (error) {
        console.error("Error getting cache from Redis:", error);
        throw error;
    }
}

export async function invalidateCache(key: string) {
    try {
        await redisClient.del(key);
    } catch (error) {
        console.error("Error invalidating cache in Redis:", error);
        throw error;
    }
}

export const cacheKeys = {
    chatMessages: (chatId: string) => `chat:${chatId}:messages`,
    contact: (ownerId: string, userId: string) => `contact:${ownerId}:${userId}`,
    contacts: (ownerId: string) => `contacts:${ownerId}`,
};