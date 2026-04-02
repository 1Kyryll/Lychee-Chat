import { useMutation } from "@tanstack/react-query";

interface SignupData {
    username: string;
    email: string;
    password: string;
}

export function useSignup() {
    return useMutation({
        mutationFn: async (data: SignupData) => {
            const response = await fetch("/api/auth/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Signup failed");
            }

            return await response.json();
        },
    });
}