import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "cyan" | "danger";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-md text-sm font-display font-bold uppercase tracking-wider transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50";
    
    const variants = {
      default: "bg-primary text-primary-foreground hover:bg-primary/90 box-shadow-neon-hover text-shadow-neon",
      cyan: "bg-secondary text-secondary-foreground hover:bg-secondary/90 box-shadow-neon-cyan-hover shadow-[0_0_10px_hsl(var(--secondary)/0.3)]",
      outline: "border-2 border-primary text-primary hover:bg-primary/10 box-shadow-neon-hover",
      ghost: "text-foreground hover:bg-primary/20 hover:text-primary",
      danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-[0_0_10px_hsl(var(--destructive)/0.3)]",
    };

    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-9 rounded-md px-3",
      lg: "h-12 rounded-md px-8 text-lg",
      icon: "h-10 w-10",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
