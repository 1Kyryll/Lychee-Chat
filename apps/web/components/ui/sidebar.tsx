"use client"; 

import * as React from "react";
import { Input } from "./input";
import { Search } from "lucide-react";

const sidebarContext = React.createContext(null);

const SidebarProvider = ({ children }: { children: React.ReactNode }) => {
    return (
        <sidebarContext.Provider value={null}>
            {children}
        </sidebarContext.Provider>
    );
}

const Sidebar = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="w-64 bg-sidebar-background h-full border-r border-border flex flex-col">
            {children}
        </div>
    );
}

const SidebarHeader = () => {
    return (
        <div className="p-4 border-b border-border">
            <h1 className="text-lg font-semibold font-secondary">Contacts</h1>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16}/>
                <Input className="mt-2 pl-10" placeholder="Search contacts..." />
            </div>
        </div>
    );
}

const SidebarContent = () => {
    return (
        <div className="p-4">
            <p>Contacts</p>
        </div>
    );
}

const SidebarFooter = () => {
    return (
        <div className="p-4 border-t border-border">
            <p>Footer</p>
        </div>
    );
}

export {
    SidebarProvider,
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarFooter 
};