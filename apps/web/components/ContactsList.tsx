"use client";

import { Contact, useGetContacts } from "@/features/contact/hooks/useGetContacts";
import { Button } from "./ui/button";
import { useChatContext } from "@/features/chat/context/ChatContext";
import { User } from "@/lib/types";

export default function ContactsList({ initialContacts, user }: { initialContacts: Contact[], user: User }) {
    const { socket } = useChatContext();
    const { data: contacts, error } = useGetContacts(initialContacts);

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

    return (
        <div className="flex flex-col">
            {contacts?.map((contact: Contact) => (
                <div key={contact._id}>
                    <Button
                        variant="ghost" 
                        onClick={() => handleContactClick(contact)}
                        className="text-lg border-b w-full rounded-none border-border font-semibold px-4 py-2">
                        {contact.user.username}
                    </Button>
                </div>
            ))}
        </div>
    );
}   