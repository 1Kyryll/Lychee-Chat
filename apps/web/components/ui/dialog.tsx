import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

const Dialog = DialogPrimitive.Root;

const DialogTrigger = DialogPrimitive.Trigger;

const DialogPortal = DialogPrimitive.Portal;

const DialogDescription = DialogPrimitive.Description;

const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Overlay>, 
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(
    ({ className, ...props }, ref) => {
        return (
            <DialogPrimitive.Overlay
                ref={ref}
                className={cn("fixed inset-0 bg-black/50", className)}
                {...props}
            />
        );
    }   
);
DialogOverlay.displayName = "DialogOverlay";

const DialogContent = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Content>, 
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(
    ({ children, className, ...props }, ref) => {
        return (
            <DialogPortal>
                <DialogOverlay forceMount/>
                <DialogPrimitive.Content
                    ref={ref}
                    className={cn("fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ", 
                        "bg-card-background rounded-lg shadow-md p-6 w-full max-w-md border border-border",
                        "data-[state=open]:animate-fade-in",
                        "data-[state=closed]:animate-fade-out", 
                        className)}
                    {...props}
                >
                    <DialogDescription className="sr-only">
                        Dialog
                    </DialogDescription>
                    {children}
                    <DialogClose className="absolute top-2 right-2 text-muted hover:text-foreground">
                        <X size={16}/>
                        <span className="sr-only">Close</span>
                    </DialogClose>
                </DialogPrimitive.Content>
            </DialogPortal>
        );
    }   
);
DialogContent.displayName = "DialogContent";

const DialogTitle = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Title>, 
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(
    ({ children, className, ...props }, ref) => {
        return (
            <DialogPrimitive.Title
                ref={ref}
                className={cn("text-2xl font-bold font-secondary text-center", className)}
                {...props}
            >
                {children}
            </DialogPrimitive.Title>
        );
    }   
);
DialogTitle.displayName = "DialogTitle";

const DialogHeader = ({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
    return (
        <div className={cn("mb-4", className)} {...props}>
            {children}
        </div>
    );
}
DialogHeader.displayName = "DialogHeader";

export { 
    Dialog, 
    DialogTrigger, 
    DialogContent,  
    DialogTitle,
    DialogHeader
};