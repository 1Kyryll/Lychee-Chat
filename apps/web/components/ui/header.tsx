import { User } from "lucide-react";

const Header = () => {
    return (
        <header className="w-full h-16 bg-background border-b border-border flex items-center justify-between px-4">
            <h1 className="text-2xl font-bold font-secondary">Lychee Chat</h1>
            <User size={20} />
        </header>
    );
}

export { Header };