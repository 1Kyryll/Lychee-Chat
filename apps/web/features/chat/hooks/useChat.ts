import { useMutation } from "@tanstack/react-query";

interface ChatData {
    members: string[]; 
}

export function useChat() {
    return useMutation({
        mutationFn: async (data: ChatData) => {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Chat creation failed");
            }

            return await response.json();
        },
    });
}