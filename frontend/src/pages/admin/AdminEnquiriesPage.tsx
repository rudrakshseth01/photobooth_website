import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Search, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateViews";
import { StatusPill } from "@/components/ui/StatusPill";
import { AdminGuard } from "@/features/admin/components/AdminGuard";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { adminApi } from "@/services/adminApi";

const HARDWARE_TRANSITIONS: Record<string, string[]> = {
  New: ["Contacted", "Configuration Discussion", "Quote Sent", "Cancelled", "Lost"],
  Contacted: ["Configuration Discussion", "Quote Sent", "Cancelled", "Lost"],
  "Configuration Discussion": ["Quote Sent", "Contacted", "Cancelled", "Lost"],
  "Quote Sent": ["Payment Pending", "Configuration Discussion", "Cancelled", "Lost"],
  "Payment Pending": ["Payment Verified", "Quote Sent", "Cancelled", "Lost"],
  "Payment Verified": ["Assembly", "Quality Check", "Cancelled"],
  Assembly: ["Quality Check", "Cancelled"],
  "Quality Check": ["Dispatched", "Assembly"],
  Dispatched: ["Delivered"],
  Delivered: [],
  Cancelled: [],
  Lost: [],
};

const EVENT_TRANSITIONS: Record<string, string[]> = {
  New: ["Availability Review", "Contacted", "Quote Sent", "Cancelled", "Lost"],
  "Availability Review": ["Contacted", "Quote Sent", "Temporary Hold", "Cancelled", "Lost"],
  Contacted: [
    "Availability Review",
    "Quote Sent",
    "Temporary Hold",
    "Advance Pending",
    "Cancelled",
    "Lost",
  ],
  "Quote Sent": ["Temporary Hold", "Advance Pending", "Cancelled", "Lost"],
  "Temporary Hold": ["Advance Pending", "Confirmed", "Quote Sent", "Cancelled", "Lost"],
  "Advance Pending": ["Confirmed", "Temporary Hold", "Cancelled", "Lost"],
  Confirmed: ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
  Lost: [],
};

function EnquiriesContent({ category }: { category?: "hardware" | "event" }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [followUpInput, setFollowUpInput] = useState("");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-enquiries", category, statusFilter, search, flaggedOnly, page],
    queryFn: () =>
      adminApi.listEnquiries({
        category,
        status: statusFilter || undefined,
        search: search || undefined,
        flagged_only: flaggedOnly,
        page,
        page_size: 20,
      }),
  });

  const { data: detail } = useQuery({
    queryKey: ["admin-enquiry-detail", selectedId],
    queryFn: () => adminApi.getEnquiryDetail(selectedId!),
    enabled: Boolean(selectedId),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { status?: string; follow_up_date?: string | null }) =>
      adminApi.updateEnquiry(selectedId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-enquiries"] });
      queryClient.invalidateQueries({ queryKey: ["admin-enquiry-detail", selectedId] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  const noteMutation = useMutation({
    mutationFn: () => adminApi.addEnquiryNote(selectedId!, noteText),
    onSuccess: () => {
      setNoteText("");
      queryClient.invalidateQueries({ queryKey: ["admin-enquiry-detail", selectedId] });
    },
  });

  const nextStatuses = detail
    ? (detail.category === "hardware" ? HARDWARE_TRANSITIONS : EVENT_TRANSITIONS)[
        detail.status
      ] || []
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
            <Input
              surface="light"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ref, name, email, phone..."
              className="pl-9 w-64"
            />
          </div>
          <Input
            surface="light"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Filter status (e.g. New)"
            className="w-44"
          />
          <label className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
            <input
              type="checkbox"
              checked={flaggedOnly}
              onChange={(e) => {
                setFlaggedOnly(e.target.checked);
                setPage(1);
              }}
            />
            Flagged dates only
          </label>
        </div>

        <Button asChild variant="secondaryLight" size="sm">
          <a href={adminApi.getEnquiryExportUrl(category)} download>
            <Download className="size-4" />
            Export CSV
          </a>
        </Button>
      </div>

      {isLoading ? <LoadingState label="Loading enquiries..." /> : null}
      {isError ? (
        <ErrorState
          surface="light"
          message="Failed to load enquiries."
          onRetry={() => refetch()}
        />
      ) : null}

      {data && data.items.length === 0 ? (
        <EmptyState
          surface="light"
          title="No Enquiries Found"
          description="Try adjusting your search or status filter."
        />
      ) : null}

      {data && data.items.length > 0 ? (
        <div className="overflow-auto rounded-xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/60 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Follow-Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.items.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => {
                    setSelectedId(item.id);
                    setFollowUpInput(item.follow_up_date || "");
                  }}
                  className="cursor-pointer hover:bg-muted/40"
                >
                  <td className="px-4 py-3 font-mono text-xs font-medium tabular-nums">
                    {item.reference_number}
                    {item.availability_flagged ? (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                        Flagged
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 capitalize">{item.category}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.full_name}</div>
                    <div className="text-xs text-muted-foreground">{item.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {item.hardware_detail
                      ? `${item.hardware_detail.product_name_snapshot} ×${item.hardware_detail.quantity} · ${item.hardware_detail.delivery_city}`
                      : item.event_detail
                      ? `${item.event_detail.event_type} · ${item.event_detail.event_date} · ${item.event_detail.city}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      surface="light"
                      tone={
                        item.status === "Confirmed" || item.status === "Delivered"
                          ? "ok"
                          : item.status === "Cancelled" || item.status === "Lost"
                          ? "bad"
                          : "warn"
                      }
                      label={item.status}
                    />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {item.follow_up_date || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {data && data.meta.total_pages > 1 ? (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Page {data.meta.page} of {data.meta.total_pages} ({data.meta.total} total)
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondaryLight"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="secondaryLight"
              disabled={page >= data.meta.total_pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      {detail ? (
        <div className="rounded-2xl border border-border bg-card p-6 space-y-6">
          <div className="flex items-start justify-between border-b border-border pb-4">
            <div>
              <p className="font-mono text-xs text-bronze">{detail.reference_number}</p>
              <h2 className="font-display text-2xl">{detail.full_name}</h2>
              <p className="text-xs text-muted-foreground">
                {detail.email} · {detail.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close enquiry detail"
              className="rounded-lg border border-border p-2 hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          </div>

          {updateMutation.isError ? (
            <ErrorState
              surface="light"
              message={
                updateMutation.error instanceof Error
                  ? updateMutation.error.message
                  : "Update failed"
              }
            />
          ) : null}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-3 text-sm">
              <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Enquiry Details
              </h3>
              {detail.hardware_detail ? (
                <dl className="space-y-1.5">
                  <div>
                    <dt className="inline font-medium">Model: </dt>
                    <dd className="inline">{detail.hardware_detail.product_name_snapshot}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Quantity: </dt>
                    <dd className="inline">{detail.hardware_detail.quantity}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Delivery: </dt>
                    <dd className="inline">
                      {detail.hardware_detail.delivery_city},{" "}
                      {detail.hardware_detail.delivery_state}
                    </dd>
                  </div>
                  {detail.hardware_detail.additional_notes ? (
                    <div>
                      <dt className="font-medium">Notes:</dt>
                      <dd className="text-muted-foreground">
                        {detail.hardware_detail.additional_notes}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
              {detail.event_detail ? (
                <dl className="space-y-1.5">
                  <div>
                    <dt className="inline font-medium">Event: </dt>
                    <dd className="inline">
                      {detail.event_detail.event_type} on {detail.event_detail.event_date}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Venue: </dt>
                    <dd className="inline">
                      {detail.event_detail.venue}, {detail.event_detail.city}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Guests: </dt>
                    <dd className="inline">{detail.event_detail.guest_count}</dd>
                  </div>
                  {detail.event_detail.additional_notes ? (
                    <div>
                      <dt className="font-medium">Notes:</dt>
                      <dd className="text-muted-foreground">
                        {detail.event_detail.additional_notes}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  Transition Status (Current: {detail.status})
                </p>
                <div className="flex flex-wrap gap-2">
                  {nextStatuses.map((next) => (
                    <Button
                      key={next}
                      size="sm"
                      variant="secondaryLight"
                      disabled={updateMutation.isPending}
                      onClick={() => updateMutation.mutate({ status: next })}
                    >
                      → {next}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1 space-y-1">
                  <label className="block font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Follow-Up Date
                  </label>
                  <Input
                    surface="light"
                    type="date"
                    value={followUpInput}
                    onChange={(e) => setFollowUpInput(e.target.value)}
                  />
                </div>
                <Button
                  size="sm"
                  variant="secondaryLight"
                  onClick={() =>
                    updateMutation.mutate({ follow_up_date: followUpInput || null })
                  }
                >
                  Save Date
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-border pt-4 md:grid-cols-2">
            <div className="space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Internal Notes
              </h3>
              <div className="space-y-2">
                <Textarea
                  surface="light"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add an internal commercial note..."
                />
                <Button
                  size="sm"
                  disabled={!noteText.trim() || noteMutation.isPending}
                  onClick={() => noteMutation.mutate()}
                >
                  Add Note
                </Button>
              </div>
              <ul className="space-y-2">
                {detail.notes.map((n) => (
                  <li key={n.id} className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                    <p className="font-medium">{n.author_name}</p>
                    <p className="mt-1 text-muted-foreground">{n.content}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Activity History
              </h3>
              <ul className="space-y-2">
                {detail.activity_logs.map((log) => (
                  <li key={log.id} className="rounded-lg border border-border p-3 text-xs">
                    <span className="font-mono font-medium">{log.action}</span> ·{" "}
                    <span className="text-muted-foreground">{log.actor_name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AdminEnquiriesPage({ category }: { category?: "hardware" | "event" }) {
  const title =
    category === "hardware"
      ? "Hardware Enquiries"
      : category === "event"
      ? "Event Enquiries"
      : "All Enquiries";
  useDocumentMeta(title, "Manage commercial enquiries.");
  return (
    <AdminGuard title={title}>{() => <EnquiriesContent category={category} />}</AdminGuard>
  );
}
