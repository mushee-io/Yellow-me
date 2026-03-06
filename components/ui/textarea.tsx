import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "min-h-[120px] w-full resize-none rounded-xl border border-white/10 bg-ink-950/60 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-gold-500/40 focus:ring-2 focus:ring-gold-500/20",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
