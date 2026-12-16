import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import { AdminGuard } from "@/features/admin/components/AdminGuard";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { adminApi } from "@/services/adminApi";

function DashboardContent() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: adminApi.getDashboard,
  });

  if (isLoading) return <LoadingState label="Loading commercial metrics..." />;
  if (isError || !data) {
    return (
      <ErrorState
        surface="light"
        message="Unable to load dashboard metrics."
        onRetry={() => refetch()}
      />
    );
  }

  const cards = [
    { label: "Total Enquiries", value: data.total_enquiries, to: "/admin/enquiries" },
    { label: "New Enquiries", value: data.new_enquiries, to: "/admin/enquiries" },
    { label: "Pending Follow-Ups", value: data.pending_follow_ups, to: "/admin/enquiries" },
    { label: "Hardware Leads", value: data.hardware_leads, to: "/admin/enquiries/hardware" },
    { label: "Event Enquiries", value: data.event_enquiries, to: "/admin/enquiries/events" },
    { label: "Confirmed Bookings", value: data.confirmed_bookings, to: "/admin/events-calendar" },
    { label: "Upcoming Events", value: data.upcoming_events, to: "/admin/events-calendar" },
    {
      label: "Flagged Event Enquiries",
      value: data.flagged_event_enquiries,
      to: "/admin/enquiries/events",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary-warm"
          >
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {card.label}
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-foreground">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/admin/enquiries"
          className="rounded-xl border border-border bg-card p-5 hover:border-primary-warm"
        >
          <h2 className="font-display text-2xl">Manage Enquiries</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Filter leads, update statuses, log internal notes, and export CSV.
          </p>
        </Link>
        <Link
          to="/admin/events-calendar"
          className="rounded-xl border border-border bg-card p-5 hover:border-primary-warm"
        >
          <h2 className="font-display text-2xl">Events &amp; Availability</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Block dates, issue temporary holds with expiry, and confirm advance-verified bookings.
          </p>
        </Link>
        <Link
          to="/admin/products"
          className="rounded-xl border border-border bg-card p-5 hover:border-primary-warm"
        >
          <h2 className="font-display text-2xl">Hardware Catalogue</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, publish, or unpublish commercial booth models.
          </p>
        </Link>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  useDocumentMeta("Admin Dashboard", "Commercial operations overview.");
  return <AdminGuard title="Dashboard">{() => <DashboardContent />}</AdminGuard>;
}
