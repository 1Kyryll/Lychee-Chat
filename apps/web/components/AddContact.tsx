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
import * as React from "react";

export default function AddContact() {
    const [open, setOpen] = React.useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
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
                </DialogHeader>
                <Input placeholder="Search user..."/>
                <Button className="mt-4 w-full">
                    Add Contact
                </Button>
            </DialogContent>
        </Dialog>
    );
}