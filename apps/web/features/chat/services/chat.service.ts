import Chat from "@packages/db/models/Chat";
import Message from "@packages/db/models/Message";
import { Message as MessageType } from "@/lib/types";
import { getCache, setCache, cacheKeys, invalidateCache } from "@packages/redis/redisCache";

export async function createChat(members: string[]) {
    if (members.length < 2) {
        throw new Error("At least 2 members are required to create a chat");
    }

    const chat = await Chat.create({ members });

    return chat;
}

export async function getChatMessages(chatId: string) {
    const chat = await Chat.findById(chatId); 
 
    if (!chat) {
        throw new Error("Chat not found");
    }

    const cache = await getCache(cacheKeys.chatMessages(chatId));

    if (cache) {
        console.log("Messages from CACHE for chatId:", chatId);
        return cache;
    }

    const messages = await Message
        .find({ chat: chatId }).sort({ createdAt: 1 })
        .lean<MessageType[]>();

    if (messages.length > 0) {
        await setCache(cacheKeys.chatMessages(chatId), messages);
        console.log("Messages from DB for chatId:", chatId);
    }

    return JSON.parse(JSON.stringify(messages)) as MessageType[];
}

export async function deleteChat(chatId?: string, members?: string[]) {
    const chat = await Chat.findOne(chatId 
        ? { _id: chatId } 
        : { members: 
            { 
                $all: members, 
                $size: members!.length 
            } 
        });

    if (!chat) {
        throw new Error("Chat not found");
    }

    await Message.deleteMany({ chat: chat._id });
    await Chat.findByIdAndDelete(chat._id);

    await invalidateCache(cacheKeys.chatMessages(chat._id.toString()));

    return true;
}