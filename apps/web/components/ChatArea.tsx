"use client";

import { Send, Plus, X } from "lucide-react";
import { Button } from "./ui/button";
import { TextArea } from "./ui/textArea";
import { Message, User } from "@/lib/types";
import { useChatContext } from "@/features/chat/context/ChatContext";
import { useState, useEffect, useRef } from "react";
import Card from "./ui/card";
import { Input } from "./ui/input";
import Image from "next/image";

type ImageType = {
    file: File; 
    preview: string;
}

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
    }, [socket, chatId, setChatMessages]); 

    const handleSendMessage = async () => {
        if ((!message.trim() && images.length === 0) || !chatId) return;

        const media = await Promise.all(
            images.map(async (img) => ({
                buffer: await img.file.arrayBuffer(),
                mimeType: img.file.type,
            }))
        );

        socket?.emit("message:send", { chatId, senderId: user._id, content: message, media });
        setMessage("");
        images.forEach((img) => URL.revokeObjectURL(img.preview));
        setImages([]);
    };

    const [images, setImages] = useState<ImageType[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const handleAddMedia = () => {
        fileInputRef.current?.click();
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);

        const imagesPreviews: ImageType[] = files.map(file => ({
            file, 
            preview: URL.createObjectURL(file) 
        }));

        setImages((prev) => [...prev, ...imagesPreviews]);
        
        e.target.value = "";
    } 

    const handleRemoveImage = (index: number) => {
        URL.revokeObjectURL(images[index].preview);
        setImages(prev => prev.filter((_, i) => i !== index));
    }

    return (
        <div className="min-h-full flex flex-col items-center flex-1">
            <div className="flex-1 overflow-y-auto flex flex-col items-center w-full">
                <h1 className="text-4xl text-center font-bold mt-5">Welcome {user?.username}!</h1>
                <p className="font-secondary font-semibold mb-5">Chat</p>
                <div className="flex flex-col gap-3 w-4xl pb-24">
                    {!chatMessages?.length ? (
                        <p className="font-secondary font-medium self-center">No messages yet.</p>
                    ) : (
                        chatMessages.map((msg, index) => (
                            <Card
                                key={index}
                                className={`font-secondary p-3 flex flex-col gap-1
                                    ${msg.senderId === user._id ? "self-end items-end" : "self-start items-start"}`}>
                                {msg.content && <p>{msg.content}</p>}
                                {msg.media && msg.media.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {msg.media.map((src, i) => (
                                            <Image
                                                key={i}
                                                src={src}
                                                alt={`media-${i}`}
                                                width={200}
                                                height={200}
                                                className="rounded object-cover max-w-200px max-h-200px"
                                            />
                                        ))}
                                    </div>
                                )}
                                <span className="text-xs text-gray-500">
                                    {new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                                </span>
                            </Card>
                        ))
                    )}
                </div>
            </div>
            <div className="h-auto sticky bottom-10 w-4xl">
                <div className="relative rounded-lg border-2 border-border bg-background">
                    {images.length > 0 && (
                        <div className="flex gap-2 p-2 pb-0 overflow-x-auto">
                            {images.map((image, index) => (
                                <div key={index} className="relative shrink-0">
                                    <Image
                                        width={80}
                                        height={80}
                                        src={image.preview}
                                        alt={`preview-${index}`}
                                        className="w-20 h-20 rounded object-cover"
                                    />
                                    <button
                                        onClick={() => handleRemoveImage(index)}
                                        className="absolute -top-1.5 -right-1.5 font-bold bg-card-background text-destructive-foreground rounded-full p-0.5 cursor-pointer">
                                        <X size={14}/>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                    <div className="relative">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute left-2 top-1/2 -translate-y-1/2 focus:outline-none"
                            onClick={handleAddMedia}
                            >
                            <Plus size={16}/>
                        </Button>
                        <Input
                            type="file"
                            ref={fileInputRef}
                            accept="image/*"
                            multiple
                            onChange={handleChange}
                            className="hidden"/>
                        <TextArea
                            placeholder="Type your message..."
                            className="pr-15 pl-12 border-0 focus-visible:ring-0"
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
            </div>
        </div>
    );
}