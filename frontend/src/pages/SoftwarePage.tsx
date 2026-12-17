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
    question: "How do I access Frame The Fit Software?",
    answer:
      "Frame The Fit Software is hosted independently at framethefitapp.vercel.app. Studios can sign in, apply for a studio account, or request a demo directly through the links on this page.",
  },
  {
    question: "Does the kiosk keep working if venue Wi-Fi drops?",
    answer:
      "Yes. Guests can continue capturing during venue Wi-Fi interruptions, and sessions automatically synchronize once connectivity returns.",
  },
  {
    question: "How are templates, prints, and guest sharing handled?",
    answer:
      "Studios can create high-quality print layouts (such as 2×6 strips and 4×6 grids), GIFs, and event skins, then deliver guest photos through instant QR-based sharing and mobile galleries.",
  },
  {
    question: "How is SaaS pricing structured?",
    answer:
      "Frame The Fit Software uses enquiry-led studio pricing tailored to your monthly event cadence and active kiosk count. Apply for a studio account or book a demo to receive a custom studio quote.",
  },
];

function ExternalSaasAction({
  href,
  label,
  variant = "primary",
}: {
  href: string;
  label: string;
  variant?: "primary" | "secondaryDark" | "secondaryLight";
}) {
  return (
    <Button asChild variant={variant}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        {label}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </a>
    </Button>
  );
}

export function SoftwarePage() {
  useDocumentMeta(
    "Frame The Fit Software — Studio Cloud & Kiosk OS (SaaS)",
    "Frame The Fit Software is our dedicated SaaS division at framethefitapp.vercel.app for photo booth operators and studios."
  );

  const { saas } = appConfig;

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="stage-glow pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              Division 02 · {saas.brandName} — A Product of {appConfig.brandName}
            </p>
            <h1 className="font-display text-4xl leading-[1.06] text-white sm:text-5xl lg:text-6xl">
              Photo Booth Software Built for Modern Event Studios.
            </h1>
            <p className="text-base leading-relaxed text-stage-muted sm:text-lg">
              Run touchscreen kiosks in the browser, create high-quality print layouts and
              event skins, continue capturing during venue Wi-Fi interruptions, and deliver
              guest photos through instant QR-based sharing.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ExternalSaasAction href={saas.appUrl} label="Visit Software Website" />
              <ExternalSaasAction
                href={saas.signupUrl}
                label="Apply for Studio Account"
                variant="secondaryDark"
              />
              <ExternalSaasAction
                href={saas.demoUrl}
                label="Book a Demo"
                variant="secondaryDark"
              />
              <ExternalSaasAction
                href={saas.pricingUrl}
                label="Pricing"
                variant="secondaryDark"
              />
              <ExternalSaasAction
                href={saas.loginUrl}
                label="Sign In"
                variant="secondaryDark"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="overflow-hidden rounded-2xl border border-white/12 bg-black/50 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
              <img
                src="/images/saas-kiosk-review.png"
                alt="Frame The Fit Software live kiosk review screen showing 2x6 photo strip, retake controls, theme switcher, and QR download"
                className="w-full h-auto block"
              />
              <figcaption className="flex items-center justify-between border-t border-white/10 bg-black/60 px-4 py-2.5 text-xs text-stage-muted">
                <span>Live Kiosk Review &amp; QR Share Screen</span>
                <span className="font-mono text-[11px] text-primary">framethefitapp.vercel.app</span>
              </figcaption>
            </figure>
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
              Studio Operations Meet Effortless Guest Delivery
            </h2>
            <p className="text-base text-muted-foreground">
              Built to keep booth sessions responsive on site—and{" "}
              <a
                href={saas.featuresUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-bronze underline"
              >
                view full technical specifications on {saas.brandName}
              </a>
              .
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Laptop,
                title: "Studios, Events & Operators",
                desc: "Manage isolated studio workspaces, role-based team access (Owner, Admin, Operator), and event lifecycles from one console.",
              },
              {
                icon: Layers,
                title: "Reusable Layouts & Event Skins",
                desc: "Create high-quality print layouts (2×6 strips, 4×6 grids, portraits, GIFs) once, then customize backgrounds, overlays, and typography per event.",
              },
              {
                icon: Sparkles,
                title: "Instant Browser Print & GIF Rendering",
                desc: "Generate 300 DPI print-ready sheets, digital downloads, and animated GIFs right in the browser without waiting on server queues.",
              },
              {
                icon: WifiOff,
                title: "Offline Venue Resilience",
                desc: "Continue capturing during venue Wi-Fi interruptions and automatically synchronize pending guest sessions when connectivity returns.",
              },
              {
                icon: QrCode,
                title: "QR Sharing & Mobile Galleries",
                desc: "Offer Photo, GIF, and Boomerang capture with retakes, then deliver guest photos through instant QR-based sharing and live event galleries.",
              },
              {
                icon: ShieldCheck,
                title: "Paired Kiosks & Attendant Controls",
                desc: "Pair booth devices quickly with temporary codes, protect on-site kiosk settings behind an attendant PIN, and control post-event gallery access.",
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
                variant="secondaryDark"
              />
              <ExternalSaasAction
                href={saas.featuresUrl}
                label="Explore Full Features"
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
