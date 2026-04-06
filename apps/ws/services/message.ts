import Message from "@packages/db/models/Message";
import { invalidateCache, cacheKeys } from "@packages/redis/redisCache";

export async function createMessage(chatId: string, senderId: string, content: string, media: string[] = []) {
    const message = await Message.create({
        chat: chatId,
        senderId: senderId,
        content: content,
        media,
    });
    console.log(`Message ${message.content} sent in chat ${chatId} by ${senderId}: ${content}`);

    await invalidateCache(cacheKeys.chatMessages(chatId));

    return message;
}