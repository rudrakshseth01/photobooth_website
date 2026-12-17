import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { EventEnquiryForm } from "@/components/forms/EventEnquiryForm";
import { HardwareEnquiryForm } from "@/components/forms/HardwareEnquiryForm";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";
import { publicApi } from "@/services/publicApi";
import { cn } from "@/lib/utils";

export function ContactPage() {
  useDocumentMeta(
    "Contact & Enquiries",
    "Submit a hardware quote request or event photo booth enquiry in India."
  );

  const [tab, setTab] = useState<"hardware" | "event">("hardware");

  const { data: siteConfig } = useQuery({
    queryKey: ["public-site-config"],
    queryFn: publicApi.getSiteConfig,
  });

  const { data: products } = useQuery({
    queryKey: ["public-hardware-products"],
    queryFn: publicApi.listHardwareProducts,
  });

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 sm:pt-36 space-y-10">
        <div className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
            Commercial Enquiries
          </p>
          <h1 className="font-display text-4xl text-white sm:text-5xl">
            Get in Touch With Our Team
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-stage-muted sm:text-base">
            Select Hardware Quote or Event Services Enquiry below. Every submission generates a
            unique commercial reference number.
          </p>
        </div>

        <div className="rounded-2xl border border-white/12 bg-stage-card p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
              {appConfig.saas.brandName}
            </p>
            <p className="text-sm text-stage-muted">
              Looking for photo booth software for your studio? Explore{" "}
              <a
                href={appConfig.saas.appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline hover:text-primary"
              >
                {appConfig.saas.brandName}
              </a>
              , request a demo or apply for a studio account.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href={appConfig.saas.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-white hover:bg-white/10"
            >
              Book a Demo
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
            <a
              href={appConfig.saas.signupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:brightness-110"
            >
              Apply for Studio
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {siteConfig &&
        (siteConfig.contact_email ||
          siteConfig.contact_phone ||
          siteConfig.business_location) ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {siteConfig.contact_email ? (
              <div className="rounded-2xl border border-white/12 bg-stage-card p-5 flex items-start gap-3">
                <Mail className="mt-0.5 size-4 text-primary shrink-0" />
                <div className="text-sm">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-stage-muted">
                    Email
                  </p>
                  <p className="mt-1 text-white">{siteConfig.contact_email}</p>
                </div>
              </div>
            ) : null}
            {siteConfig.contact_phone ? (
              <div className="rounded-2xl border border-white/12 bg-stage-card p-5 flex items-start gap-3">
                <Phone className="mt-0.5 size-4 text-primary shrink-0" />
                <div className="text-sm">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-stage-muted">
                    Phone / WhatsApp
                  </p>
                  <p className="mt-1 text-white">{siteConfig.contact_phone}</p>
                </div>
              </div>
            ) : null}
            {siteConfig.business_location ? (
              <div className="rounded-2xl border border-white/12 bg-stage-card p-5 flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 text-primary shrink-0" />
                <div className="text-sm">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-stage-muted">
                    Operations
                  </p>
                  <p className="mt-1 text-white">{siteConfig.business_location}</p>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="inline-flex rounded-xl border border-white/12 bg-stage-card p-1">
          <button
            type="button"
            onClick={() => setTab("hardware")}
            className={cn(
              "min-h-[44px] rounded-lg px-5 text-sm font-medium transition-colors",
              tab === "hardware"
                ? "bg-primary text-primary-foreground"
                : "text-white/75 hover:text-white"
            )}
          >
            Hardware Quote
          </button>
          <button
            type="button"
            onClick={() => setTab("event")}
            className={cn(
              "min-h-[44px] rounded-lg px-5 text-sm font-medium transition-colors",
              tab === "event"
                ? "bg-primary text-primary-foreground"
                : "text-white/75 hover:text-white"
            )}
          >
            Event Services Enquiry
          </button>
        </div>

        {tab === "hardware" ? (
          <HardwareEnquiryForm products={products || []} sourcePage="/contact" />
        ) : (
          <EventEnquiryForm sourcePage="/contact" />
        )}
      </div>
    </PublicLayout>
  );
}
