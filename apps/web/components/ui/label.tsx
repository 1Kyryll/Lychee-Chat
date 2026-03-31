import * as LabelPrimitive from "@radix-ui/react-label";
import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";

const labelVariants = cva(
    "text-sm font-semibold text-foreground",
    {
        variants: {
            size: {
                default: "text-sm",
                sm: "text-xs",
                md: "text-sm",
                lg: "text-lg",
            },
        },
        defaultVariants: {
            size: "default",
        }
    }
);

type LabelProps = React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>;

const Label = React.forwardRef<
    React.ComponentRef<typeof LabelPrimitive.Root>, 
    LabelProps
>(
    ({ className, children, size, ...props }, ref) => {
        return (
            <LabelPrimitive.Root
                ref={ref}   
                className={cn(labelVariants({ size }), className)}
                {...props}
            >
                {children}
            </LabelPrimitive.Root>
        ); 
    }
);

Label.displayName = LabelPrimitive.Root.displayName;

export { Label, labelVariants };