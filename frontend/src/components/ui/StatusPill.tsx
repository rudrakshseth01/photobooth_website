import { cn } from "@/lib/utils";

export type StatusTone = "ok" | "warn" | "bad" | "idle";

interface StatusPillProps {
  tone?: StatusTone;
  label: string;
  surface?: "dark" | "light";
  className?: string;
}

const TONE_CLASSES: Record<"dark" | "light", Record<StatusTone, string>> = {
  dark: {
    ok: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    warn: "border-amber-500/30 bg-amber-500/10 text-amber-200",
    bad: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    idle: "border-white/15 bg-white/5 text-white/70",
  },
  light: {
    ok: "border-emerald-600/25 bg-emerald-50 text-emerald-800",
    warn: "border-amber-600/25 bg-amber-50 text-amber-800",
    bad: "border-rose-600/25 bg-rose-50 text-rose-800",
    idle: "border-border bg-muted text-muted-foreground",
  },
};

const DOT_CLASSES: Record<StatusTone, string> = {
  ok: "bg-emerald-400",
  warn: "bg-amber-400",
  bad: "bg-rose-400",
  idle: "bg-current opacity-50",
};

export function StatusPill({
  tone = "idle",
  label,
  surface = "dark",
  className,
}: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-xs font-medium",
        TONE_CLASSES[surface][tone],
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOT_CLASSES[tone])} />
      {label}
    </span>
  );
}
