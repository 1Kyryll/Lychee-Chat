import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, type, ...props }, ref) => {
    return (
        <input
            ref={ref}
            type={type || "text"}
            className={cn("block font-secondary w-full bg-background rounded-md ring-offset-2 shadow-sm p-2 focus:outline-none focus:ring-2 focus:ring-primary", className)}
            {...props}
        />
    );
});
Input.displayName = "Input";

export { Input };