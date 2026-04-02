"use client";

import { UserPlus } from "lucide-react";
import { Button } from "./ui/button";
import { 
    Dialog, 
    DialogTrigger, 
    DialogContent, 
    DialogHeader, 
    DialogTitle 
} from "./ui/dialog";
import { Input } from "./ui/input";
import { useContact } from "@/features/contact/hooks/useContact";
import * as React from "react";

export default function AddContact() {
    const [open, setOpen] = React.useState(false);
    const [username, setUsername] = React.useState("");
    const [error, setError] = React.useState("");

    const { mutate: addContact } = useContact();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        addContact({ username },
            {
                onSuccess: () => {
                    setOpen(false);
                    setError("");
                    setUsername("");
                },
                onError: (error) => {
                    setError(error.message);
                }
            }
        );
    };

    return (
        <Dialog open={open} onOpenChange={() => {
            setOpen(!open); 
            setError("");
            setUsername("");
        }}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <UserPlus size={16}/>
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Add Contact
                    </DialogTitle>
                    {error && <p className="text-red-500 font-bold text-center">{error}</p>}
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <Input placeholder="Search user..." onChange={(e) => setUsername(e.target.value)}/>
                    <Button
                        variant="default"
                        className="mt-4 w-full"
                        type="submit"
                        >
                        Add Contact
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}