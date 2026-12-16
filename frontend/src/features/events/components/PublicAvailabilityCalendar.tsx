import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import { StatusPill } from "@/components/ui/StatusPill";
import { cn } from "@/lib/utils";
import { publicApi } from "@/services/publicApi";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function PublicAvailabilityCalendar({
  selectedDate,
  onSelectDate,
}: {
  selectedDate?: string;
  onSelectDate?: (dateStr: string) => void;
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["public-availability", year, month],
    queryFn: () => publicApi.getEventAvailability(year, month),
  });

  const handlePrev = () => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNext = () => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const monthLabel = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));

  // Monday-first offset (0 = Mon ... 6 = Sun)
  const firstDayOffset = (new Date(year, month - 1, 1).getDay() + 6) % 7;

  return (
    <div className="rounded-2xl border border-white/12 bg-stage-card p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
            Live Calendar · IST (Asia/Kolkata)
          </p>
          <h3 className="mt-1 font-display text-2xl text-white">{monthLabel}</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous month"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next month"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <StatusPill tone="ok" label="Available" />
        <StatusPill tone="bad" label="Unavailable" />
      </div>

      {isLoading ? <LoadingState label="Checking availability..." /> : null}
      {isError ? (
        <div className="mt-6">
          <ErrorState
            message="Could not load event availability calendar."
            onRetry={() => refetch()}
          />
        </div>
      ) : null}

      {data ? (
        <div className="mt-6">
          <div className="grid grid-cols-7 gap-2 text-center font-mono text-[11px] uppercase tracking-wider text-stage-muted">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOffset }).map((_, idx) => (
              <div key={`empty-${idx}`} aria-hidden="true" />
            ))}
            {data.days.map((day) => {
              const dayNum = Number(day.date.split("-")[2]);
              const isAvailable = day.status === "available";
              const isSelected = selectedDate === day.date;
              return (
                <button
                  key={day.date}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => isAvailable && onSelectDate?.(day.date)}
                  title={isAvailable ? `${day.date}: Available` : `${day.date}: Unavailable`}
                  className={cn(
                    "flex min-h-[48px] flex-col items-center justify-center rounded-xl border p-1.5 font-mono text-xs tabular-nums transition-all",
                    isAvailable
                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-200 hover:border-primary hover:bg-primary/15 cursor-pointer"
                      : "border-white/10 bg-white/[0.02] text-white/35 cursor-not-allowed line-through",
                    isSelected && "ring-2 ring-primary border-primary bg-primary/20 text-white"
                  )}
                >
                  <span>{dayNum}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
