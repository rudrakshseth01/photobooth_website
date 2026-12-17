import { PublicLayout } from "@/components/layout/PublicLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";

export function TermsPage() {
  useDocumentMeta(
    "Terms & Conditions",
    "Commercial enquiry, hardware quotation, and event booking terms."
  );

  return (
    <PublicLayout>
      <article className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 sm:pt-36 space-y-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
          Legal
        </p>
        <h1 className="font-display text-4xl text-white sm:text-5xl">
          Terms &amp; Conditions
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-stage-muted sm:text-base">
          <p>
            Submitting a hardware or event enquiry through {appConfig.brandName} does not
            create a binding order, contract, or event reservation.
          </p>
          <p>
            Event dates are confirmed only after advance payment verification and written
            confirmation issued by an authorized administrator. Temporary holds are subject to
            configured expiry times in India Standard Time (Asia/Kolkata).
          </p>
          <p>
            Hardware specifications, delivery timelines, and warranty terms are governed by the
            formal written quotation issued for each build.
          </p>
          <p>
            Use of {appConfig.saas.brandName} (our independently hosted studio SaaS and guest kiosk
            platform) is governed separately by the{" "}
            <a
              href={appConfig.saas.termsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Software Terms &amp; Conditions
            </a>
            .
          </p>
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            Owner Input Pending Before Final Publication: [Legal Entity Name], [Registered
            Business Address], [Governing Law &amp; Jurisdiction], and [Commercial /
            Cancellation Policy].
          </p>
        </div>
      </article>
    </PublicLayout>
  );
}
