import { Worker, Job } from "bullmq";
import { redisClient } from "@packages/redis/redisClient";
import sharp from "sharp";
import Message from "@packages/db/models/Message";

type MediaJobData = {
    messageId: string;
    index: number;
    buffer: number[];
    mimeType: string;
};

async function processMedia(job: Job<MediaJobData>) {
    const { messageId, index, buffer, mimeType } = job.data;

    const input = Buffer.from(buffer);

    let compressed: Buffer;

    if (mimeType === "image/png") {
        compressed = await sharp(input).png({ quality: 70 }).toBuffer();
    } else if (mimeType === "image/webp") {
        compressed = await sharp(input).webp({ quality: 70 }).toBuffer();
    } else {
        compressed = await sharp(input).jpeg({ quality: 70 }).toBuffer();
    }

    const base64 = `data:${mimeType};base64,${compressed.toString("base64")}`;

    await Message.findByIdAndUpdate(messageId, {
        $set: { [`media.${index}`]: base64 },
    });

    console.log(
        `[media.worker] Compressed image for message ${messageId}: ${input.length} -> ${compressed.length} bytes`
    );
}

export const mediaWorker = new Worker("processMedia", processMedia, {
    connection: redisClient.duplicate({ maxRetriesPerRequest: null }),
    concurrency: 3,
});

mediaWorker.on("failed", (job, err) => {
    console.error(`[media.worker] Job ${job?.id} failed:`, err.message);
});
