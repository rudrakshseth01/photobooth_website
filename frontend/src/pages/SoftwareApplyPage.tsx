import { ArrowUpRight, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";

export function SoftwareApplyPage() {
  useDocumentMeta(
    "Studio Software Access",
    "Access the existing Photo Booth SaaS portal for studio onboarding, sign-in, and demos."
  );

  const { saas } = appConfig;
  const hasAnyUrl = Boolean(saas.signupUrl || saas.appUrl || saas.loginUrl || saas.demoUrl);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 pt-32 pb-20 sm:px-6">
        <div className="rounded-2xl border border-white/12 bg-stage-card p-8 sm:p-10 space-y-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
            External SaaS Portal
          </p>
          <h1 className="font-display text-4xl text-white sm:text-5xl">
            Studio Account &amp; Application Access
          </h1>
          <p className="text-base leading-relaxed text-stage-muted">
            Our Photo Booth SaaS platform is hosted as an independent application. Use the
            official portal links below to sign in, launch your studio workspace, or apply for
            a new studio account.
          </p>

          {hasAnyUrl ? (
            <div className="flex flex-wrap gap-3 pt-2">
              {saas.signupUrl ? (
                <Button asChild>
                  <a href={saas.signupUrl} target="_blank" rel="noopener noreferrer">
                    Apply for Studio Account
                    <ArrowUpRight className="size-4" />
                  </a>
                </Button>
              ) : null}
              {saas.appUrl ? (
                <Button asChild variant="secondaryDark">
                  <a href={saas.appUrl} target="_blank" rel="noopener noreferrer">
                    Launch App
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              ) : null}
              {saas.loginUrl ? (
                <Button asChild variant="secondaryDark">
                  <a href={saas.loginUrl} target="_blank" rel="noopener noreferrer">
                    Sign In
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-200 space-y-3">
              <p>
                The external SaaS portal URLs (<code>VITE_SAAS_SIGNUP_URL</code>,{" "}
                <code>VITE_SAAS_APP_URL</code>, <code>VITE_SAAS_LOGIN_URL</code>) are not yet
                configured in this environment.
              </p>
              <Button asChild size="sm">
                <Link to="/contact">Contact Us for Studio Access</Link>
              </Button>
            </div>
          )}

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
