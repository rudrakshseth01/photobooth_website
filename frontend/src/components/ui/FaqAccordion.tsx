import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({
  items,
  surface = "dark",
}: {
  items: FaqItem[];
  surface?: "dark" | "light";
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div
      className={cn(
        "divide-y rounded-2xl border",
        surface === "dark"
          ? "divide-white/10 border-white/12 bg-white/[0.02]"
          : "divide-border border-border bg-card"
      )}
    >
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.question}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex min-h-[52px] w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-white/[0.02]"
            >
              <span
                className={cn(
                  "text-base font-medium",
                  surface === "dark" ? "text-stage-foreground" : "text-foreground"
                )}
              >
                {item.question}
              </span>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 transition-transform",
                  isOpen && "rotate-180",
                  surface === "dark" ? "text-primary" : "text-bronze"
                )}
                aria-hidden="true"
              />
            </button>
            {isOpen ? (
              <div
                className={cn(
                  "px-6 pb-5 text-sm leading-relaxed",
                  surface === "dark" ? "text-stage-muted" : "text-muted-foreground"
                )}
              >
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
