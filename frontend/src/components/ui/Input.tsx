import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  surface?: "dark" | "light";
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, surface = "dark", ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border px-3.5 text-base md:text-sm transition-colors focus-visible:outline-none focus-visible:ring-2",
        surface === "dark"
          ? "border-white/15 bg-white/5 text-white placeholder:text-white/45 focus-visible:border-primary/60 focus-visible:ring-primary/50"
          : "border-border bg-card text-foreground placeholder:text-muted-foreground focus-visible:border-primary-warm focus-visible:ring-primary-warm/40",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  surface?: "dark" | "light";
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, surface = "dark", ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[110px] w-full rounded-xl border px-3.5 py-2.5 text-base md:text-sm transition-colors focus-visible:outline-none focus-visible:ring-2",
        surface === "dark"
          ? "border-white/15 bg-white/5 text-white placeholder:text-white/45 focus-visible:border-primary/60 focus-visible:ring-primary/50"
          : "border-border bg-card text-foreground placeholder:text-muted-foreground focus-visible:border-primary-warm focus-visible:ring-primary-warm/40",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
