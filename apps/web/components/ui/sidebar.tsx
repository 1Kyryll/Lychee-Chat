"use client"; 

import * as React from "react";
import { Input } from "./input";
import { Search } from "lucide-react";
import AddContact from "../AddContact";
import ContactsList from "../ContactsList";

const SidebarContext = React.createContext(null);

const useSidebarContext = () => {   
    const context = React.useContext(SidebarContext);
    
    if (!context) {
        throw new Error("useSidebarContext must be used within a SidebarProvider");
    }
    
    return context;
}

const SidebarProvider = ({ children }: { children: React.ReactNode }) => {
    return (
        <SidebarContext.Provider value={null}>
            {children}
        </SidebarContext.Provider>
    );
};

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
            <div className="flex justify-between items-center">
                <h1 className="text-lg font-semibold font-secondary">Contacts</h1>
                <AddContact/>
            </div> 
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16}/>
                <Input className="mt-2 pl-10" placeholder="Search contacts..." />
            </div>
        </div>
    );
}

const SidebarContent = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="overflow-y-auto">
            {children}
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
    SidebarFooter,
    useSidebarContext
};