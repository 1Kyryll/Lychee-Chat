"use client";

import { Send } from "lucide-react";
import { Button } from "./ui/button";
import { TextArea } from "./ui/textArea";
import { socket } from "@/lib/socket";
import { useEffect, useState } from "react";

export default function ChatSocket() {
    const [message, setMessage] = useState("");

    useEffect(() => {
        socket.connect();
    }, []);

    const sendMessage = () => {
        if (message.trim() === "") return;

        socket.emit("message", message);
        setMessage("");
    };

    return (
        <div className="sticky bottom-10 w-4xl">
            <TextArea 
                placeholder="Type your message..." 
                className="pr-15"
                rows={1}
                onChange={(e) => setMessage(e.target.value)}
                value={message}
            />
            <Button 
                variant="default" 
                size="icon" 
                className="absolute right-2 top-1/2 -translate-y-1/2 focus:outline-none"
                onClick={sendMessage}>
                    <Send size={16}/>
            </Button>
        </div>
    );
}