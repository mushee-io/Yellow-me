import * as React from "react";
import { cn } from "@/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
};

const sizes: Record<NonNullable<Props["size"]>, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

const variants: Record<NonNullable<Props["variant"]>, string> = {
  primary:
    "bg-gold-500 text-ink-950 hover:bg-gold-400 active:bg-gold-600 shadow-glow",
  ghost:
    "bg-transparent text-white/90 hover:bg-white/5 active:bg-white/10",
  outline:
    "bg-transparent text-white/90 border border-white/10 hover:border-white/20 hover:bg-white/5",
};

export const Button = React.forwardRef<HTMLButtonElement, Props>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/60 disabled:opacity-50 disabled:pointer-events-none",
        sizes[size],
        variants[variant],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
