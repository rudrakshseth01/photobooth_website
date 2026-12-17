import { Calendar, Check, Heart, Building2, PartyPopper } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { EventEnquiryForm } from "@/components/forms/EventEnquiryForm";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";
import { PublicAvailabilityCalendar } from "@/features/events/components/PublicAvailabilityCalendar";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const EVENT_FAQS: FaqItem[] = [
  {
    question: "Does submitting an event enquiry reserve my date?",
    answer:
      "No. Submitting an enquiry checks initial interest and starts a conversation. A date is confirmed only after advance payment verification and written confirmation from our team.",
  },
  {
    question: "What does 'Unavailable' mean on the public calendar?",
    answer:
      "Unavailable dates indicate that our event unit is either booked, on a temporary hold, in transit, or scheduled for maintenance. Private client and venue details are never shown publicly.",
  },
  {
    question: "Are instant prints and digital sharing included?",
    answer:
      "Both instant thermal prints (4x6 or 2x6 strips) and QR digital sharing are available depending on your selected package and venue setup. Specify your preference in the enquiry form.",
  },
];

export function EventsPage() {
  useDocumentMeta(
    "Event Services",
    "Attended luxury photo booth experiences for weddings, corporate events, and private celebrations in India."
  );

  const [selectedDate, setSelectedDate] = useState<string>("");

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="stage-glow pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              Division 03 · Frame The Fit Events (India)
            </p>
            <h1 className="font-display text-4xl leading-[1.06] text-white sm:text-5xl lg:text-6xl">
              Experiential Photography for Remarkable Gatherings.
            </h1>
            <p className="text-base leading-relaxed text-stage-muted sm:text-lg">
              Attended photo booth hospitality for Indian weddings, corporate brand activations,
              and milestone celebrations. Clean studio lighting, bespoke print templates, and
              seamless guest delivery.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <a href="#event-availability">
                  <Calendar className="size-4" />
                  Check Availability &amp; Enquire
                </a>
              </Button>
              <Button asChild variant="secondaryDark">
                <Link to="/events/availability">Full Calendar View</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/12 bg-stage-deep">
              <img
                src="/images/ftf-signature-booth.jpg"
                alt="Frame The Fit Signature Oval Photo Booth set up in front of a luxury gold-sequin wedding backdrop"
                className="aspect-[4/5] max-h-[520px] w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Event Categories */}
      <section className="bg-bone py-16 text-foreground sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
              Tailored Experiences
            </p>
            <h2 className="font-display text-3xl sm:text-4xl">
              Crafted for Every Occasion
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Heart,
                title: "Weddings & Sangeets",
                desc: "Warm editorial lighting, custom monogrammed 4x6 or 2x6 keepsake strips, and attentive on-site hosts.",
              },
              {
                icon: Building2,
                title: "Corporate & Brand Galas",
                desc: "Co-branded overlays, instant QR sharing, and clean booth footprints suited for hotels and convention venues.",
              },
              {
                icon: PartyPopper,
                title: "Birthdays & Private Events",
                desc: "Effortless setup for milestone dinners, anniversaries, and private celebrations with instant guest downloads.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-card p-6 space-y-3"
                >
                  <Icon className="size-5 text-bronze" aria-hidden="true" />
                  <h3 className="font-display text-2xl">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-wider text-bronze">
                Service Areas &amp; Packages
              </p>
              <p className="text-sm text-muted-foreground">
                Serving Mumbai, Pune, Bengaluru, Delhi NCR, Jaipur, Udaipur, Goa, and
                destination venues across India. Custom package quotes are issued per event
                duration and print volume.
              </p>
            </div>
            <ul className="flex flex-wrap gap-4 text-xs font-medium text-foreground shrink-0">
              <li className="flex items-center gap-1.5">
                <Check className="size-4 text-bronze" /> Instant Prints
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="size-4 text-bronze" /> QR Sharing
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="size-4 text-bronze" /> On-Site Attendant
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Live Availability Calendar + Event Enquiry Form */}
      <section id="event-availability" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              Availability &amp; Enquiry
            </p>
            <h2 className="font-display text-3xl text-white sm:text-4xl">
              Check Dates &amp; Request an Event Quote
            </h2>
            <p className="text-sm text-stage-muted sm:text-base">
              Select an available date on the calendar below to pre-fill your enquiry.
              Submitting an enquiry does not reserve a date.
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
              <EventEnquiryForm selectedDate={selectedDate} sourcePage="/events" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
          <h2 className="font-display text-3xl text-white">Event Services FAQs</h2>
          <FaqAccordion items={EVENT_FAQS} surface="dark" />
        </div>
      </section>
    </PublicLayout>
  );
}
