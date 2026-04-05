"use client";

import * as React from "react";
import { Contact } from "@/lib/types";
import { Button } from "./ui/button";
import { useChatContext } from "@/features/chat/context/ChatContext";
import { User } from "@/lib/types";
import { Trash2 } from "lucide-react";
import { User as UserIcon } from "lucide-react";
import { deleteContactAction } from "@/features/contact/actions/contact.actions";

export default function ContactsList({ contacts, user }: { contacts: Contact[], user: User }) {
    const { socket, setChatMessages } = useChatContext();
    const [deleteError, setDeleteError] = React.useState<string | null>(null);

    const handleContactClick = (contact: Contact) => {
        socket?.emit("chat:join", {
            members: [
                contact.user._id,
                user._id
            ]
        });
    };

    const handleContactDelete = async (contactId: string) => {
        setChatMessages([]);
        setDeleteError(null);
        try {
            await deleteContactAction(contactId);
        } catch (error) {
            setDeleteError(error instanceof Error ? error.message : "Failed to delete contact");
        }
    };

    return (
        <div className="flex flex-col">
            {deleteError && (
                <p className="text-red-500 text-sm px-2 py-1">{deleteError}</p>
            )}
            {contacts?.map((contact: Contact) => (
                <div key={contact._id} className="flex justify-between items-center border-b px-2 border-border group">
                    <Button
                        variant="ghost"
                        size="md"
                        onClick={() => handleContactClick(contact)}
                        className="text-lg my-1 font-semibold"
                    >
                        <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center mr-2 text-foreground">
                            <UserIcon size={16} />
                        </div>
                        {contact.user.username}
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleContactDelete(contact._id)}
                    >
                        <Trash2 size={16} className="opacity-0 group-hover:opacity-100" />
                    </Button>
                </div>
            ))}
        </div>
    );
}   