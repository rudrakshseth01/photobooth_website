import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] motion-reduce:transform-none min-h-[44px] cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground font-semibold hover:brightness-110",
        secondaryDark:
          "border border-white/15 bg-white/5 text-white hover:bg-white/10",
        secondaryLight:
          "border border-border bg-card text-foreground hover:bg-muted",
        ghostDark: "text-white/80 hover:bg-white/10 hover:text-white",
        ghostLight: "text-foreground/80 hover:bg-muted hover:text-foreground",
        destructive:
          "bg-destructive text-white hover:brightness-110",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-10 px-4 text-xs min-h-[40px]",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
