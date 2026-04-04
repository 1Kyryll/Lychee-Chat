"use client";

import { Contact, useGetContacts } from "@/features/contact/hooks/useGetContacts";
import { Button } from "./ui/button";
import { useChatContext } from "@/features/chat/context/ChatContext";
import { User } from "@/lib/types";
import { Trash2 } from "lucide-react";
import { User as UserIcon } from "lucide-react";
import { useDeleteContact } from "@/features/contact/hooks/useDeleteContact";

export default function ContactsList({ initialContacts, user }: { initialContacts: Contact[], user: User }) {
    const { socket, setChatMessages } = useChatContext();
    const { data: contacts, error } = useGetContacts(initialContacts);
    const { mutate: deleteContact } = useDeleteContact();

    if (error) {
        return <div className="text-red-500 font-bold">Error: {error.message}</div>;
    }

    const handleContactClick = (contact: Contact) => {
        socket?.emit("chat:join", { 
            members: [
                contact.user._id,
                user._id
            ]
        });
    }

    const handleContactDelete = (contactId: string) => { 
        deleteContact({ contactId, ownerId: user._id });
        setChatMessages([]);
    };

    return (
        <div className="flex flex-col">
            {contacts?.map((contact: Contact) => (
                <div key={contact._id} className="flex justify-between items-center border-b px-2 border-border group">
                    <Button
                        variant="ghost"
                        size="md" 
                        onClick={() => handleContactClick(contact)}
                        className="text-lg my-1 font-semibold"
                        >
                        <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center mr-2 text-foreground">
                            <UserIcon size={16}/>
                        </div>
                        {contact.user.username}
                    </Button>
                    <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleContactDelete(contact._id)}
                    >
                        <Trash2 size={16} className="opacity-0 group-hover:opacity-100"/>
                    </Button>
                </div>
            ))}
        </div>
    );
}   