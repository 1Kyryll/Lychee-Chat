import { useMutation } from "@tanstack/react-query";

export function useLogout() {
    return useMutation({
        mutationFn: async () => {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
            });

            return response;
        },
    });
}