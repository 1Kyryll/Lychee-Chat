"use client" 

import { createContext, useState, useContext, useEffect } from "react";
import io from "socket.io-client";

type ChatContextType = {
    socket: ReturnType<typeof io> | null;
    chatId: string | null;
    setChatId: (chatId: string | null) => void;
}

const ChatContext = createContext<ChatContextType>({
    socket: null,
    chatId: null,
    setChatId: () => {},
});

export const useChatContext = () => {
    const ctx = useContext(ChatContext);
    
    if (!ctx) {
        throw new Error("useChatContext must be used within a ChatProvider");
    }

    return ctx;
};

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
    const [chatId, setChatId] = useState<string | null>(null);

    const socket = io("http://localhost:4000", {
        autoConnect: false,
    });

    useEffect(() => {
        socket.connect();

        socket.on("chat:joined", ({ chatId }) => {
            setChatId(chatId);
        });

        return () => {
            socket.disconnect();
        }
    });
    
    return (
        <ChatContext.Provider value={{ socket, chatId, setChatId }}>
            {children}
        </ChatContext.Provider>
    );
};

