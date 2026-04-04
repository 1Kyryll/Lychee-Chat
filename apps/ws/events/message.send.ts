import { Socket } from "socket.io";
import { createMessage } from "../services/message";
import { publish } from "@packages/redis/pubsub";
import { EventHandler } from "./events";

export const messageSendHandler: EventHandler = (socket: Socket) => async ({ chatId, senderId, content }: { chatId: string, senderId: string, content: string }) => {
    const message = await createMessage(chatId, senderId, content);
    await publish("chat:message", {
        _id: message._id.toString(),
        chat: message.chat.toString(),
        senderId: message.senderId.toString(),
        content: message.content,
        createdAt: message.createdAt.toISOString()
    });
};

