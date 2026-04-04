import { useMutation, useQueryClient } from "@tanstack/react-query";

interface ContactData {
    contactId: string;
    ownerId: string;
}

export function useDeleteContact() {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async (data: ContactData) => {
            const response = await fetch("/api/contact/delete", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to delete contact");
            }

            return await response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["contacts"] });
        }
    });
}