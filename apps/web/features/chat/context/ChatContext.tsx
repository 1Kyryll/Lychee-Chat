"use client" 

import { createContext, useState, useContext, useEffect } from "react";
import io from "socket.io-client";
import { Message } from "@/lib/types";

type ChatContextType = {
    socket: ReturnType<typeof io> | null;
    chatId: string | null;
    setChatId: (chatId: string | null) => void;
    chatMessages: Message[];
    setChatMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

const ChatContext = createContext<ChatContextType>({
    socket: null,
    chatId: null,
    setChatId: () => {},
    chatMessages: [],
    setChatMessages: () => {},
});

export const useChatContext = () => {
    const ctx = useContext(ChatContext);
    
    if (!ctx) {
        throw new Error("useChatContext must be used within a ChatProvider");
    }

    return ctx;
};


const socket = io(process.env.NEXT_PUBLIC_WS_URL || "http://localhost:4000", {
    autoConnect: false,
});

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
    const [chatId, setChatId] = useState<string | null>(null);
    const [chatMessages, setChatMessages] = useState<Message[]>([]);

    useEffect(() => {
        socket.connect();

        socket.on("chat:joined", ({ chatId }) => {
            setChatId(chatId);
        });

        return () => {
            socket.disconnect();
        }
    }, []);

    return (
        <ChatContext.Provider value={{ socket, chatId, setChatId, chatMessages, setChatMessages }}>
            {children}
        </ChatContext.Provider>
    );
};

