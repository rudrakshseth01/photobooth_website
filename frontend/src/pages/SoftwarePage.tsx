import {
  ArrowUpRight,
  Check,
  Laptop,
  Layers,
  QrCode,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";

const SOFTWARE_FAQS: FaqItem[] = [
  {
    question: "How do I access the Frame The Fit SaaS application?",
    answer:
      "The Frame The Fit Studio Cloud & Kiosk OS is hosted independently at framethefitapp.vercel.app. Studios can sign in, apply for a studio workspace, or request a demo directly through the links on this page.",
  },
  {
    question: "Does the kiosk work if venue Wi-Fi drops mid-event?",
    answer:
      "Yes. Sessions save into browser IndexedDB first via an auto-sync upload outbox, so spotty venue Wi-Fi never stops shooting and pending uploads drain automatically on reconnect.",
  },
  {
    question: "How are templates and print layouts handled?",
    answer:
      "Reusable print blueprints (2×6 double strips, 4×6 grids, single portraits, square GIF layouts) are separated from event skins. Client-side 300 DPI Canvas 2D compositing renders digital downloads, duplicated print sheets, and 4-frame GIFs directly in the browser.",
  },
  {
    question: "How is SaaS pricing structured?",
    answer:
      "Frame The Fit uses enquiry-led studio pricing tailored to your monthly event cadence and active kiosk count. Apply for a studio account or book a demo to receive a custom studio quote.",
  },
];

function ExternalSaasAction({
  href,
  label,
  fallbackTo = "/software/apply",
  variant = "primary",
}: {
  href: string;
  label: string;
  fallbackTo?: string;
  variant?: "primary" | "secondaryDark" | "secondaryLight";
}) {
  if (href) {
    return (
      <Button asChild variant={variant}>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {label}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </Button>
    );
  }
  return (
    <Button asChild variant={variant}>
      <Link to={fallbackTo}>{label}</Link>
    </Button>
  );
}

export function SoftwarePage() {
  useDocumentMeta(
    "Photo Booth Software (SaaS) — Studio Cloud & Kiosk OS",
    "Run touchscreen photo booth kiosks in the browser with 300 DPI compositing, separated blueprints & event skins, offline IndexedDB capture, and instant QR delivery."
  );

  const { saas } = appConfig;

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="stage-glow pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
            Division 02 · Studio Cloud &amp; Kiosk OS (SaaS)
          </p>
          <h1 className="max-w-3xl font-display text-4xl leading-[1.06] text-white sm:text-5xl lg:text-6xl">
            Photo Booth Software Built for Modern Event Studios.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-stage-muted sm:text-lg">
            Run touchscreen kiosks in the browser, customize print skins, shoot through offline
            venues with IndexedDB persistence, and deliver instant QR downloads to guests.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <ExternalSaasAction href={saas.signupUrl} label="Apply for a Studio Account" />
            <ExternalSaasAction
              href={saas.demoUrl}
              label="Book a Demo"
              fallbackTo="/contact"
              variant="secondaryDark"
            />
            <ExternalSaasAction
              href={saas.appUrl}
              label="Launch App"
              variant="secondaryDark"
            />
            <ExternalSaasAction
              href={saas.loginUrl}
              label="Sign In"
              variant="secondaryDark"
            />
          </div>
        </div>
      </section>

      {/* Warm-Bone Studio Cloud & Kiosk Capabilities */}
      <section className="bg-bone py-16 text-foreground sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
              Platform Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl">
              Multi-Console Architecture: Studio Cloud Meets Mobile Delivery
            </h2>
            <p className="text-base text-muted-foreground">
              Built to keep booth sessions responsive on site—even when venue Wi-Fi drops
              mid-event.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Laptop,
                title: "Multi-Tenant Workspaces & Roles",
                desc: "Isolated studio accounts with Owner, Admin, and Operator permissions plus Draft, Active, Paused, Completed, and Archived event states.",
              },
              {
                icon: Layers,
                title: "Separated Blueprints & Event Skins",
                desc: "Define photo slot coordinates once (2×6 double strips, 4×6 grids, portraits, square GIFs), then swap custom backgrounds, PNG overlays, and typography.",
              },
              {
                icon: Sparkles,
                title: "300 DPI Browser Compositing",
                desc: "Client-side Canvas 2D compositing renders digital downloads, duplicated print sheets, and 4-frame animated GIFs without server rendering delays.",
              },
              {
                icon: WifiOff,
                title: "Offline IndexedDB & Auto-Sync Outbox",
                desc: "Sessions save into browser IndexedDB first so spotty venue Wi-Fi never stops shooting; pending uploads drain automatically on reconnect.",
              },
              {
                icon: QrCode,
                title: "Live Guest Review & QR Delivery",
                desc: "Photo, GIF, and Boomerang modes with template-aware framing guides, color filters, single-photo retakes, theme switching, and instant QR/gallery links.",
              },
              {
                icon: ShieldCheck,
                title: "Device Pairing, PIN & 7-Day Trash",
                desc: "Paired kiosk device codes, 6-digit booth attendant PINs, configurable post-event gallery policies, and 7-day soft-delete event restoration.",
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-border bg-card p-6 space-y-3"
                >
                  <Icon className="size-5 text-bronze" aria-hidden="true" />
                  <h3 className="font-display text-2xl text-foreground">{feat.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Workflows & Enquiry-Led Pricing */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/12 bg-stage-card p-8 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
              Verified Kiosk &amp; Studio Workflow
            </p>
            <h2 className="font-display text-3xl text-white">
              From Blueprint Design to Guest Gallery
            </h2>
            <ul className="space-y-3 text-sm text-stage-muted">
              {[
                "Configure event countdowns, retake limits, and gallery access policies",
                "Pair booth kiosks cleanly with device codes and 6-digit attendant PINs",
                "Capture Photo, GIF, or Boomerang sessions with single-collage retakes",
                "Deliver instant mobile share links, live event galleries, and local Wi-Fi downloads",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/12 bg-stage-card p-8 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
              Pricing (Enquiry-Led)
            </p>
            <h2 className="font-display text-3xl text-white">
              Pricing Tailored to Your Studio Volume
            </h2>
            <p className="text-sm leading-relaxed text-stage-muted">
              Frame The Fit onboards studios through direct consultation so plans match your
              monthly event cadence and active kiosk count. Request a studio account or book a
              walkthrough directly on the SaaS portal.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <ExternalSaasAction href={saas.signupUrl} label="Apply for Studio" />
              <ExternalSaasAction
                href={saas.demoUrl}
                label="Request Pricing / Demo"
                fallbackTo="/contact"
                variant="secondaryDark"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
          <h2 className="font-display text-3xl text-white">Software FAQs</h2>
          <FaqAccordion items={SOFTWARE_FAQS} surface="dark" />
        </div>
      </section>
    </PublicLayout>
  );
}
