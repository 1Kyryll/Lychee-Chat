import { useMutation } from "@tanstack/react-query";

interface LoginData {
    username: string;
    password: string;
}

export function useLogin() {
    return useMutation({
        mutationFn: async (data: LoginData) => {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Login failed");
            }

            return await response.json();
        },
    });
}