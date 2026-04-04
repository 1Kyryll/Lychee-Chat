import { redisPubSubClient } from "./redisClient";

export async function publish(channel: string, payload: any) {
    try {
        await redisPubSubClient.publish(channel, JSON.stringify(payload));
    } catch (error) {
        console.error("Error publishing message to Redis:", error);
        throw error;
    }
}

export async function subscribe(channel: string, callback: (payload: any) => void) {
    try {
        const subscriber = redisPubSubClient.duplicate();
        await subscriber.subscribe(channel);
        subscriber.on("message", (chan, payload) => {
            if (chan === channel) {
                callback(JSON.parse(payload));
            }
        });
    } catch (error) {
        console.error("Error subscribing to Redis channel:", error);
        throw error;
    }
}