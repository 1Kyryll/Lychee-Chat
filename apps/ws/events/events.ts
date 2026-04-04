import { Socket } from "socket.io";
import { chatJoinHandler } from "./chat.join";
import { messageSendHandler } from "./message.send";

export type EventHandler = (
    socket: Socket, 
 ) => (...args: any[]) => void;

const events: Record<string, EventHandler> = {
    "chat:join": chatJoinHandler,
    "message:send": messageSendHandler,
};

export function registerEvents(socket: Socket) {
    for (const [event, handler] of Object.entries(events)) {
        socket.on(event, (...args) => {
            try {
                handler(socket)(...args);
            } catch (error) {
                console.error(`Error handling event ${event}:`, error);
            }
        });
    }
}