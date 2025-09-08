import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

interface MaterialCardProps extends HTMLAttributes<HTMLDivElement> {
  elevation?: number;
  outlined?: boolean;
}

const MaterialCard = forwardRef<HTMLDivElement, MaterialCardProps>(
  ({ className, elevation = 1, outlined = false, children, ...props }, ref) => {
    const elevationClasses = {
      0: "",
      1: "shadow-sm",
      2: "shadow-md",
      3: "shadow-lg",
      4: "shadow-xl",
    };

    const borderClasses = outlined ? "border border-border" : "";

    return (
      <div
        className={cn(
          "bg-card text-card-foreground rounded-lg",
          elevationClasses[elevation as keyof typeof elevationClasses],
          borderClasses,
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  }
);

MaterialCard.displayName = "MaterialCard";

const MaterialCardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("p-6 pb-4", className)}
      {...props}
    />
  )
);

MaterialCardHeader.displayName = "MaterialCardHeader";

const MaterialCardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("p-6 pt-0", className)}
      {...props}
    />
  )
);

MaterialCardContent.displayName = "MaterialCardContent";

export { MaterialCard, MaterialCardHeader, MaterialCardContent };
