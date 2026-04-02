import express from "express";
import { Server as SocketIOServer} from "socket.io";
import http from "http";

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
    cors: {
        origin: "http://localhost:3000",
    }
});

io.on("connection", (socket) => {
    console.log("A user connected: " + socket.id);
    socket.on("message", (msg) => {
        console.log("Received message: " + msg); 
    });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log(`WebSocket server is running on port ${PORT}`);
});