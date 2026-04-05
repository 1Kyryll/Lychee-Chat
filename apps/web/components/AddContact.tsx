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
import { addContactAction } from "@/features/contact/actions/contact.actions";
import * as React from "react";
import { useActionState } from "react";

export default function AddContact() {
    const [open, setOpen] = React.useState(false);
    const [dialogKey, setDialogKey] = React.useState(0);
    const [state, formAction, pending] = useActionState(addContactAction, null);

    // Close dialog when action succeeds (state becomes null after a submission)
    const formRef = React.useRef<HTMLFormElement>(null);
    const prevPendingRef = React.useRef(false);

    React.useEffect(() => {
        if (prevPendingRef.current && !pending && !state?.error) {
            setOpen(false);
            formRef.current?.reset();
        }
        prevPendingRef.current = pending;
    }, [pending, state]);

    return (
        <Dialog open={open} onOpenChange={(next) => {
            setOpen(next);
            if (next) setDialogKey(k => k + 1);  // increment key on open to reset form state
        }}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <UserPlus size={16} />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Contact</DialogTitle>
                    {state?.error && (
                        <p className="text-red-500 font-bold text-center">{state.error}</p>
                    )}
                </DialogHeader>
                <form key={dialogKey} ref={formRef} action={formAction}>
                    <Input name="username" placeholder="Search user..." />
                    <Button
                        variant="default"
                        className="mt-4 w-full"
                        type="submit"
                        disabled={pending}
                    >
                        {pending ? "Adding..." : "Add Contact"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}