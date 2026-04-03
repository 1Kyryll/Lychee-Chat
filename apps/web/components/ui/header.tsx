"use client";

import { useLogout } from "@/features/auth/hooks/useLogout";
import { LogOut } from "lucide-react";
import { Button } from "./button";
import { redirect } from "next/navigation";

const Header = () => {
    const { mutate: logout } = useLogout();

    return (
        <header className="w-full h-16 bg-background border-b border-border flex items-center justify-between px-4">
            <h1 className="text-2xl font-bold font-secondary">Lychee Chat</h1>
            <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                    logout()
                    redirect("/login");
                }}
            >
                <LogOut size={20} />
            </Button>
        </header>
    );
}

export { Header };