import Chat from "@packages/db/models/Chat";
import Message from "@packages/db/models/Message";
import { Message as MessageType } from "@/lib/types";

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

    const messages = await Message
        .find({ chat: chatId }).sort({ createdAt: 1 })
        .lean<MessageType[]>();

    return JSON.parse(JSON.stringify(messages)) as MessageType[];
}