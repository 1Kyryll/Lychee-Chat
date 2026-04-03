import express from "express";
import http from "http";
import { Server } from "socket.io";
import Chat from "@packages/db/models/Chat";
import { connectToDb } from "@packages/db/mongoClient";
import { publish, subscribe } from "@packages/redis/pubsub";
import Message from "@packages/db/models/Message";

const PORT = process.env.PORT || 4000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000"
    }
});


connectToDb().then(() => {
    io.on("connection", (socket) => {
        console.log("a user connected: " + socket.id);

        socket.on("chat:join", async ({ members }) => {
            let chat = await Chat.findOne({ members: { $all: members } });
            if(!chat) {
                chat = await Chat.create({ members });
                console.log(`Created chat: ${chat._id} with members ${members.join(", ")}`);
            } else {
                console.log(`Found chat: ${chat._id} with members ${members.join(", ")}`);
            }
            socket.join(chat._id.toString());
            socket.emit("chat:joined", { chatId: chat._id.toString() });
        });

        socket.on("message:send", async ({ chatId, senderId, content }) => {
            const message = await Message.create({ 
                chat: chatId, 
                senderId: senderId, 
                content: content 
            });
            console.log(`Message ${message.content} sent in chat ${chatId} by ${senderId}: ${content}`);
            await publish("chat:message", {
                _id: message._id.toString(),
                chat: message.chat.toString(),
                senderId: message.senderId.toString(),
                content: message.content,
                createdAt: message.createdAt.toISOString()
            });
        });
    });
    
    subscribe("chat:message", (payload) => {
        console.log("Received message from Redis:", payload);
        io.to(payload.chat.toString()).emit("message:new", payload);
    });
}).catch((error) => {
    console.error("Failed to connect to MongoDB:", error); 
});

server.listen(PORT, () => {
    console.log(`WebSocket server is running on port ${PORT}`);
});