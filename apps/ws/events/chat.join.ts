import { Socket } from "socket.io";
import { createChat } from "../services/chat";
import { EventHandler } from "./events";

export const chatJoinHandler: EventHandler = (socket: Socket) => async ({ members }) => {
    const chat = await createChat(members);

    socket.join(chat._id.toString());
    socket.emit("chat:joined", { chatId: chat._id.toString() });
};    
        