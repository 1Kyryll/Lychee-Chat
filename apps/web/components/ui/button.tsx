"use client";

import * as React from "react";
import { cva, VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex items-center justify-center rounded-md text-sm font-medium cursor-pointer font-secondary", 
    {
        variants: {
            variant: {
                default: "bg-primary text-white hover:bg-primary-hover",
                ghost: "bg-transparent text-foreground hover:bg-gray-200",
                outline: "bg-transparent border border-border text-foreground hover:bg-gray-100",
            },
            size: {
                default: "px-4 py-2",
                sm: "px-3 py-1",
                md: "px-4 py-2",
                lg: "px-5 py-3",
                icon: "p-2",
            }
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        }
    }
);

export interface ButtonProps extends React.ComponentPropsWithoutRef<"button">, VariantProps<typeof buttonVariants> {
    asChild?: boolean; 
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ children, className, variant, size, asChild, ...props }, ref) => 
{
    const Comp = asChild ? Slot : "button";
    
    return (
        <Comp
            ref={ref} 
            className={cn(buttonVariants({ variant, size }), className)}
            {...props}
        >
            {children}
        </Comp>
  );
});
Button.displayName = "Button";

export { Button, buttonVariants };