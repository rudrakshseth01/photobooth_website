import { useState } from "react";
import { EventEnquiryForm } from "@/components/forms/EventEnquiryForm";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PublicAvailabilityCalendar } from "@/features/events/components/PublicAvailabilityCalendar";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

export function EventsAvailabilityPage() {
  useDocumentMeta(
    "Event Availability Calendar",
    "Check live IST date availability for photo booth event services in India."
  );

  const [selectedDate, setSelectedDate] = useState<string>("");

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-36 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
            Event Services · Availability
          </p>
          <h1 className="font-display text-4xl text-white sm:text-5xl">
            Event Availability Calendar
          </h1>
          <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
            Dates are displayed in India Standard Time (Asia/Kolkata). Click any available date
            to populate the enquiry form. Confirmed bookings require verified advance payment
            and written confirmation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <PublicAvailabilityCalendar
              selectedDate={selectedDate}
              onSelectDate={(d) => setSelectedDate(d)}
            />
          </div>
          <div className="lg:col-span-7">
            <EventEnquiryForm
              selectedDate={selectedDate}
              sourcePage="/events/availability"
            />
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
