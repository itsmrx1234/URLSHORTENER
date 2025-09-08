import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface MaterialButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outlined" | "text";
  size?: "small" | "medium" | "large";
  elevation?: boolean;
  fullWidth?: boolean;
}

const MaterialButton = forwardRef<HTMLButtonElement, MaterialButtonProps>(
  ({ className, variant = "primary", size = "medium", elevation = true, fullWidth, children, disabled, ...props }, ref) => {
    const baseClasses = "inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";
    
    const variantClasses = {
      primary: "bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary/20",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90 focus:ring-secondary/20",
      outlined: "border-2 border-primary text-primary bg-transparent hover:bg-primary/5 focus:ring-primary/20",
      text: "text-primary bg-transparent hover:bg-primary/5 focus:ring-primary/20",
    };

    const sizeClasses = {
      small: "px-3 py-1.5 text-sm",
      medium: "px-4 py-2 text-base",
      large: "px-6 py-3 text-lg",
    };

    const elevationClasses = elevation && !disabled ? "shadow-md hover:shadow-lg" : "";
    const disabledClasses = disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer";
    const widthClasses = fullWidth ? "w-full" : "";

    return (
      <button
        className={cn(
          baseClasses,
          variantClasses[variant],
          sizeClasses[size],
          elevationClasses,
          disabledClasses,
          widthClasses,
          className
        )}
        ref={ref}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

MaterialButton.displayName = "MaterialButton";

export { MaterialButton };
