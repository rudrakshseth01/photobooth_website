import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import { StatusPill } from "@/components/ui/StatusPill";
import { AdminGuard } from "@/features/admin/components/AdminGuard";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { adminApi } from "@/services/adminApi";

function AdminCalendarContent() {
  const queryClient = useQueryClient();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const [blockStart, setBlockStart] = useState("");
  const [blockEnd, setBlockEnd] = useState("");
  const [blockType, setBlockType] = useState("maintenance");
  const [blockReason, setBlockReason] = useState("");

  const [holdDate, setHoldDate] = useState("");
  const [holdHours, setHoldHours] = useState("48");
  const [holdNotes, setHoldNotes] = useState("");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-calendar", year, month],
    queryFn: () => adminApi.getCalendar(year, month),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-calendar", year, month] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  const blockMutation = useMutation({
    mutationFn: () =>
      adminApi.createBlock({
        start_date: blockStart,
        end_date: blockEnd || blockStart,
        block_type: blockType,
        internal_reason: blockReason,
      }),
    onSuccess: () => {
      setBlockStart("");
      setBlockEnd("");
      setBlockReason("");
      invalidate();
    },
  });

  const deleteBlockMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteBlock(id),
    onSuccess: invalidate,
  });

  const holdMutation = useMutation({
    mutationFn: () => {
      const expires = new Date(Date.now() + Number(holdHours) * 3600 * 1000).toISOString();
      return adminApi.createHold({
        event_date: holdDate,
        expires_at: expires,
        internal_notes: holdNotes || undefined,
      });
    },
    onSuccess: () => {
      setHoldDate("");
      setHoldNotes("");
      invalidate();
    },
  });

  const releaseHoldMutation = useMutation({
    mutationFn: (id: string) => adminApi.releaseHold(id),
    onSuccess: invalidate,
  });

  const confirmHoldMutation = useMutation({
    mutationFn: (holdId: string) =>
      adminApi.confirmHold(holdId, {
        advance_verified: true,
        written_confirmation_issued: true,
        customer_name: "Verified Booking",
        customer_email: "ops@framethefit.in",
        customer_phone: "+91 98200 00000",
        event_type: "Event",
        city: "Mumbai",
        venue: "Confirmed Venue",
      }),
    onSuccess: invalidate,
  });

  const cancelBookingMutation = useMutation({
    mutationFn: (id: string) => adminApi.cancelBooking(id),
    onSuccess: invalidate,
  });

  const monthLabel = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));

  const handleBlockSubmit = (e: FormEvent) => {
    e.preventDefault();
    blockMutation.mutate();
  };

  const handleHoldSubmit = (e: FormEvent) => {
    e.preventDefault();
    holdMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <h2 className="font-display text-2xl">{monthLabel}</h2>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondaryLight"
            onClick={() => {
              if (month === 1) {
                setYear((y) => y - 1);
                setMonth(12);
              } else {
                setMonth((m) => m - 1);
              }
            }}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            size="sm"
            variant="secondaryLight"
            onClick={() => {
              if (month === 12) {
                setYear((y) => y + 1);
                setMonth(1);
              } else {
                setMonth((m) => m + 1);
              }
            }}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleBlockSubmit}
          className="rounded-xl border border-border bg-card p-5 space-y-4"
        >
          <h3 className="font-display text-xl">Block Date or Range</h3>
          {blockMutation.isError ? (
            <ErrorState
              surface="light"
              message={
                blockMutation.error instanceof Error
                  ? blockMutation.error.message
                  : "Failed to block dates"
              }
            />
          ) : null}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              surface="light"
              type="date"
              required
              value={blockStart}
              onChange={(e) => setBlockStart(e.target.value)}
            />
            <Input
              surface="light"
              type="date"
              value={blockEnd}
              onChange={(e) => setBlockEnd(e.target.value)}
              placeholder="End date (optional)"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              className="h-11 rounded-xl border border-border bg-card px-3 text-sm"
              value={blockType}
              onChange={(e) => setBlockType(e.target.value)}
            >
              <option value="confirmed_event">Confirmed Event</option>
              <option value="travel">Travel</option>
              <option value="setup">Setup</option>
              <option value="maintenance">Maintenance</option>
              <option value="personal">Personal</option>
              <option value="other">Other</option>
            </select>
            <Input
              surface="light"
              required
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Private internal reason..."
            />
          </div>
          <Button type="submit" size="sm" disabled={blockMutation.isPending}>
            Block Dates
          </Button>
        </form>

        <form
          onSubmit={handleHoldSubmit}
          className="rounded-xl border border-border bg-card p-5 space-y-4"
        >
          <h3 className="font-display text-xl">Create Temporary Hold</h3>
          {holdMutation.isError ? (
            <ErrorState
              surface="light"
              message={
                holdMutation.error instanceof Error
                  ? holdMutation.error.message
                  : "Failed to create hold"
              }
            />
          ) : null}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              surface="light"
              type="date"
              required
              value={holdDate}
              onChange={(e) => setHoldDate(e.target.value)}
            />
            <Input
              surface="light"
              type="number"
              min={1}
              max={720}
              value={holdHours}
              onChange={(e) => setHoldHours(e.target.value)}
              placeholder="Expiry (hours)"
            />
          </div>
          <Input
            surface="light"
            value={holdNotes}
            onChange={(e) => setHoldNotes(e.target.value)}
            placeholder="Internal hold notes (optional)"
          />
          <Button type="submit" size="sm" disabled={holdMutation.isPending}>
            Create Hold
          </Button>
        </form>
      </div>

      {isLoading ? <LoadingState label="Loading calendar records..." /> : null}
      {isError ? (
        <ErrorState
          surface="light"
          message="Could not load calendar."
          onRetry={() => refetch()}
        />
      ) : null}

      {data ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <h3 className="font-display text-xl">Date Blocks ({data.blocks.length})</h3>
            <ul className="space-y-2 text-xs">
              {data.blocks.map((b) => (
                <li
                  key={b.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="font-mono font-medium">
                      {b.start_date} → {b.end_date}
                    </p>
                    <p className="text-muted-foreground">
                      [{b.block_type}] {b.internal_reason}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBlockMutation.mutate(b.id)}
                    aria-label="Delete block"
                    className="text-rose-600 hover:text-rose-800"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <h3 className="font-display text-xl">Temporary Holds ({data.holds.length})</h3>
            <ul className="space-y-2 text-xs">
              {data.holds.map((h) => (
                <li key={h.id} className="rounded-lg border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-medium">{h.event_date}</span>
                    <StatusPill
                      surface="light"
                      tone={h.status === "active" ? "warn" : "idle"}
                      label={h.status}
                    />
                  </div>
                  {h.internal_notes ? (
                    <p className="text-muted-foreground">{h.internal_notes}</p>
                  ) : null}
                  {h.status === "active" ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => confirmHoldMutation.mutate(h.id)}
                      >
                        Confirm Booking
                      </Button>
                      <Button
                        size="sm"
                        variant="secondaryLight"
                        onClick={() => releaseHoldMutation.mutate(h.id)}
                      >
                        Release
                      </Button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <h3 className="font-display text-xl">
              Confirmed Bookings ({data.bookings.length})
            </h3>
            <ul className="space-y-2 text-xs">
              {data.bookings.map((bk) => (
                <li key={bk.id} className="rounded-lg border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-medium">{bk.event_date}</span>
                    <StatusPill
                      surface="light"
                      tone={bk.status === "confirmed" ? "ok" : "bad"}
                      label={bk.status}
                    />
                  </div>
                  <p className="font-medium">{bk.customer_name}</p>
                  <p className="text-muted-foreground">
                    {bk.event_type} · {bk.venue}, {bk.city}
                  </p>
                  {bk.status === "confirmed" ? (
                    <Button
                      size="sm"
                      variant="secondaryLight"
                      onClick={() => cancelBookingMutation.mutate(bk.id)}
                    >
                      Cancel Booking
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AdminCalendarPage({ title = "Events Calendar" }: { title?: string }) {
  useDocumentMeta(title, "Manage event availability, date blocks, holds, and bookings.");
  return <AdminGuard title={title}>{() => <AdminCalendarContent />}</AdminGuard>;
}
