import express from "express";
import http from "http";
import { Server } from "socket.io";
import { connectToDb } from "@packages/db/mongoClient";
import { subscribe } from "@packages/redis/pubsub";
import { registerEvents } from "./events/events";
import "./workers/media.worker";

const PORT = process.env.PORT || 4000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.CORS_ORIGIN || "http://localhost:3000"
    }
});

connectToDb().then(() => {
    io.on("connection", (socket) => {
        console.log("a user connected: " + socket.id);

        registerEvents(socket);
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