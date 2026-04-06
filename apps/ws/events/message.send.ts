import { Socket } from "socket.io";
import { createMessage } from "../services/message";
import { publish } from "@packages/redis/pubsub";
import { addMediaJob } from "../queues/media.queue";
import { EventHandler } from "./events";

type MediaPayload = {
    buffer: ArrayBuffer;
    mimeType: string;
};

type MessagePayload = {
    chatId: string;
    senderId: string;
    content: string;
    media?: MediaPayload[];
};

export const messageSendHandler: EventHandler = (socket: Socket) => async ({ chatId, senderId, content, media }: MessagePayload) => {
    const mediaDataUris: string[] = [];
    const mediaJobs: { buffer: Buffer; mimeType: string }[] = [];

    if (media?.length) {
        for (const item of media) {
            const buf = Buffer.from(item.buffer);
            mediaDataUris.push(`data:${item.mimeType};base64,${buf.toString("base64")}`);
            mediaJobs.push({ buffer: buf, mimeType: item.mimeType });
        }
    }

    const message = await createMessage(chatId, senderId, content, mediaDataUris);

    for (let i = 0; i < mediaJobs.length; i++) {
        await addMediaJob(message._id.toString(), i, mediaJobs[i].buffer, mediaJobs[i].mimeType);
    }

    await publish("chat:message", {
        _id: message._id.toString(),
        chat: message.chat.toString(),
        senderId: message.senderId.toString(),
        content: message.content,
        media: message.media,
        createdAt: message.createdAt.toISOString()
    });
};
