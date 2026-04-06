import { Queue } from "bullmq";
import { redisClient } from "@packages/redis/redisClient";

export const mediaQueue = new Queue("processMedia", {
    connection: redisClient.duplicate({ maxRetriesPerRequest: null }),
});

export async function addMediaJob(messageId: string, index: number, buffer: Buffer, mimeType: string) {
    await mediaQueue.add(
        "processMedia",
        { messageId, index, buffer: Array.from(buffer), mimeType },
        {
            attempts: 3,
            backoff: { type: "exponential", delay: 5000 },
            removeOnComplete: true,
            removeOnFail: true,
        }
    );
}
