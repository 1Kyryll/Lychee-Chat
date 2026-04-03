"use client";

import { cn } from "@/lib/utils";
import * as React from "react"; 

const TextArea = React.forwardRef<
    HTMLTextAreaElement, 
    React.TextareaHTMLAttributes<HTMLTextAreaElement>>
(({ className, rows, placeholder, ...props }, ref) => {
    const handleResize = (event: React.FormEvent<HTMLTextAreaElement>) => {
        const textarea = event.currentTarget;
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;
    };

    return (
        <textarea 
            placeholder={placeholder || "Type your message..."}
            rows={rows || 1}
            onInput={handleResize}
            className={cn("py-3 px-4 block resize-none overflow-hidden font-secondary w-full bg-background border border-border rounded-md ring-offset-0 focus:ring-0 focus:outline-none", className)}
            ref={ref}
            {...props}
        />
    );
});
TextArea.displayName = "TextArea";

export { TextArea };