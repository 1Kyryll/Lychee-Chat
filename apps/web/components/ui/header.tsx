import { LogOut } from "lucide-react";
import { Button } from "./button";
import { logoutAction } from "@/features/auth/actions/auth.actions";

const Header = () => {
    return (
        <header className="w-full h-16 bg-background border-b border-border flex items-center justify-between px-4">
            <h1 className="text-2xl font-bold font-secondary">Lychee Chat</h1>
            <form action={logoutAction}>
                <Button variant="ghost" size="icon" type="submit">
                    <LogOut size={20} />
                </Button>
            </form>
        </header>
    );
};

export { Header };