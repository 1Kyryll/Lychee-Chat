"use client";

import { Send } from "lucide-react";
import { Button } from "./ui/button";
import { TextArea } from "./ui/textArea";
import { Message, User } from "@/lib/types";
import { useChatContext } from "@/features/chat/context/ChatContext";
import { useState, useEffect } from "react";
import Card from "./ui/card";

export default function ChatArea({ user }: { user: User }) {
    const [message, setMessage] = useState("");

    const { socket, chatId, chatMessages, setChatMessages } = useChatContext();

    useEffect(() => {
        if (!socket || !chatId) return;

        const messageHandler = (newMessage: Message) => {
            if (newMessage.chat !== chatId) return;
            setChatMessages(prev => [...prev, newMessage]); 
            console.log("New message received:", newMessage.content);
        };

        const loadInitialMessages = async ({ chatId: incomingChatId }: { chatId: string }) => {
            const res = await fetch(`/api/messages/${incomingChatId}`);
            const data = await res.json();
            setChatMessages(data.messages ?? []);
        };

        socket.on("chat:joined", loadInitialMessages);
        socket.on("message:new", messageHandler);

        return () => {
            socket.off("chat:joined", loadInitialMessages);
            socket.off("message:new", messageHandler); 
        };
    }, [socket, chatId]); 

    const handleSendMessage = () => {
        if (message.trim() && chatId) {
            socket?.emit("message:send", { chatId, senderId: user._id, content: message });
            setMessage("");
        }
    };

    return (
        <div className="min-h-full flex flex-col items-center flex-1">
            <h1 className="text-4xl text-center font-bold mt-5">Welcome {user?.username}!</h1>
            <div className="flex-1 overflow-y-auto flex flex-col items-center w-full">
                <p className="font-secondary font-semibold mb-5">Chat</p>
                <div className="flex flex-col gap-3 w-4xl">
                    {!chatMessages?.length ? (
                        <p className="font-secondary font-medium self-center">No messages yet.</p>
                    ) : (
                        chatMessages.map((msg, index) => (
                            <Card 
                                key={index} 
                                className={`font-secondary p-3 flex flex-col gap-1
                                    ${msg.senderId === user._id ? "self-end items-end" : "self-start items-start"}`}>
                                <p>{msg.content}</p>    
                                <span className="text-xs text-gray-500">
                                    {new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                                </span>
                            </Card>
                        ))
                    )}
                </div>
            </div> 
            <div className="sticky bottom-10 w-4xl">
                <TextArea
                    placeholder="Type your message..."
                    className="pr-15"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                />
                <Button 
                    variant="default" 
                    size="icon"
                    onClick={handleSendMessage} 
                    className="absolute right-2 top-1/2 -translate-y-1/2 focus:outline-none">
                        <Send size={16}/>
                </Button>
            </div>
        </div>
    );
}