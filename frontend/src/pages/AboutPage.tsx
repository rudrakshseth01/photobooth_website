import { Link } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";

export function AboutPage() {
  useDocumentMeta(
    "About Us",
    "About our photo booth hardware, software, and event services company in India."
  );

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 sm:pt-36 space-y-12">
        <div className="space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
            About {appConfig.brandName}
          </p>
          <h1 className="font-display text-4xl text-white sm:text-5xl">
            Built at the Intersection of Photography, Hardware &amp; Software.
          </h1>
          <p className="text-base leading-relaxed text-stage-muted sm:text-lg">
            {appConfig.brandName} operates three complementary divisions in India: commercial
            photo booth hardware manufacturing, our independently hosted photo booth SaaS
            platform, and attended event services for weddings and corporate gatherings.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-white/12 bg-stage-card p-6 space-y-2">
            <p className="font-mono text-xs text-primary">01 · {appConfig.brandName} Hardware</p>
            <h2 className="font-display text-2xl text-white">Studio Enclosures</h2>
            <p className="text-sm text-stage-muted">
              Signature oval photo booth hardware engineered for portability, studio lighting, and
              commercial event reliability.
            </p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-stage-card p-6 space-y-2">
            <p className="font-mono text-xs text-primary">02 · {appConfig.saas.brandName}</p>
            <h2 className="font-display text-2xl text-white">SaaS Platform</h2>
            <p className="text-sm text-stage-muted">
              Multi-tenant studio console and offline-capable kiosk software hosted
              independently at{" "}
              <a
                href={appConfig.saas.appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                framethefitapp.vercel.app
              </a>
              .
            </p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-stage-card p-6 space-y-2">
            <p className="font-mono text-xs text-primary">
              03 · {appConfig.brandName} Event Services
            </p>
            <h2 className="font-display text-2xl text-white">Live Hospitality</h2>
            <p className="text-sm text-stage-muted">
              Full-service booth rentals across India with on-site attendants and custom print
              design.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/12 bg-stage-card p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl text-white">Have a specific project?</h2>
            <p className="text-sm text-stage-muted">
              Connect with our commercial team for hardware quotes or event availability.
            </p>
          </div>
          <Button asChild>
            <Link to="/contact">Contact Us</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
