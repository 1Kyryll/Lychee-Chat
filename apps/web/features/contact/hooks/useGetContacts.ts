import { useQuery } from "@tanstack/react-query";

export interface Contact {
    _id: string;
    user: {
        _id: string;
        username: string;
    };
}

export function useGetContacts(initialContacts: Contact[]) {
    return useQuery<Contact[]>({
        queryKey: ["contacts"],
        queryFn: async () => {
            const response = await fetch("/api/contact", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to fetch contacts");
            }

            const data = await response.json();
            return data.contacts;
        },
        initialData: initialContacts,
        retry: false,
    });
}