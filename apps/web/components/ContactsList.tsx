"use client";

import { Contact, useGetContacts } from "@/features/contact/hooks/useGetContacts";

export default function ContactsList({ initialContacts }: { initialContacts: Contact[] }) {
    const { data: contacts, error } = useGetContacts(initialContacts);

    if (error) {
        return <div className="text-red-500 font-bold">Error: {error.message}</div>;
    }

    return (
        <div className="flex flex-col gap-2">
            {contacts?.map((contact: Contact) => (
                <div key={contact._id}>
                    <h1 className="text-lg font-semibold px-4 py-2">
                        {contact.user.username}
                    </h1>
                    <hr className="text-border"/>
                </div>
            ))}
        </div>
    );
}   