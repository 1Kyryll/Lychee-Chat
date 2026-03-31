import { cn } from "@/lib/utils";

const Card = ({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
    return (
        <div 
            className={cn("bg-card-background rounded-lg shadow-md p-6 w-fit h-fit border border-border", className)} 
            {...props}
        >
            {children}
        </div>
    );
}
Card.displayName = "Card";

export default Card;