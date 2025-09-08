import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef, useState } from "react";

interface MaterialInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  variant?: "outlined" | "filled";
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

const MaterialInput = forwardRef<HTMLInputElement, MaterialInputProps>(
  ({ className, label, error, helperText, variant = "outlined", startIcon, endIcon, ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    const baseInputClasses = "w-full px-4 py-3 text-base bg-background transition-all duration-200 focus:outline-none";
    const variantClasses = variant === "outlined" 
      ? "border border-input rounded-md focus:border-primary focus:ring-2 focus:ring-primary/20"
      : "border-b-2 border-input rounded-t-md bg-muted/30 focus:border-primary";
    
    const errorClasses = error ? "border-destructive focus:border-destructive focus:ring-destructive/20" : "";
    const iconPadding = startIcon ? "pl-12" : endIcon ? "pr-12" : "";

    return (
      <div className="space-y-2">
        {label && (
          <label className={cn(
            "block text-sm font-medium transition-colors",
            error ? "text-destructive" : "text-foreground"
          )}>
            {label}
          </label>
        )}
        <div className="relative">
          {startIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              {startIcon}
            </div>
          )}
          <input
            className={cn(
              baseInputClasses,
              variantClasses,
              errorClasses,
              iconPadding,
              className
            )}
            ref={ref}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            {...props}
          />
          {endIcon && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              {endIcon}
            </div>
          )}
        </div>
        {(error || helperText) && (
          <p className={cn(
            "text-sm",
            error ? "text-destructive" : "text-muted-foreground"
          )}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

MaterialInput.displayName = "MaterialInput";

export { MaterialInput };
