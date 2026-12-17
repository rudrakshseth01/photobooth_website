import { ArrowUpRight, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";

export function SoftwareApplyPage() {
  useDocumentMeta(
    "Frame The Fit Software Portal",
    "Access Frame The Fit Software for studio onboarding, pricing, demos, and sign-in."
  );

  const { saas } = appConfig;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 pt-32 pb-20 sm:px-6">
        <div className="rounded-2xl border border-white/12 bg-stage-card p-8 sm:p-10 space-y-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
            {saas.brandName} · A Product of {appConfig.brandName}
          </p>
          <h1 className="font-display text-4xl text-white sm:text-5xl">
            Studio Account &amp; Application Access
          </h1>
          <p className="text-base leading-relaxed text-stage-muted">
            {saas.brandName} is hosted as a dedicated SaaS application at{" "}
            <span className="font-mono text-white">framethefitapp.vercel.app</span>. Use the official
            portal links below to sign in, book a demo, view pricing, or apply for a studio account.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <a href={saas.signupUrl} target="_blank" rel="noopener noreferrer">
                Apply for Studio Account
                <ArrowUpRight className="size-4" />
              </a>
            </Button>
            <Button asChild variant="secondaryDark">
              <a href={saas.demoUrl} target="_blank" rel="noopener noreferrer">
                Book a Demo
                <ExternalLink className="size-4" />
              </a>
            </Button>
            <Button asChild variant="secondaryDark">
              <a href={saas.appUrl} target="_blank" rel="noopener noreferrer">
                Launch Software Site
                <ExternalLink className="size-4" />
              </a>
            </Button>
            <Button asChild variant="secondaryDark">
              <a href={saas.loginUrl} target="_blank" rel="noopener noreferrer">
                Sign In
                <ExternalLink className="size-4" />
              </a>
            </Button>
          </div>

          <div className="border-t border-white/10 pt-5">
            <Link to="/software" className="text-sm text-primary hover:underline">
              ← Back to Software Overview
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
