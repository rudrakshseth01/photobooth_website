import { PublicLayout } from "@/components/layout/PublicLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";

export function PrivacyPolicyPage() {
  useDocumentMeta("Privacy Policy", "Privacy practices for commercial enquiries.");

  return (
    <PublicLayout>
      <article className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 sm:pt-36 space-y-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
          Legal
        </p>
        <h1 className="font-display text-4xl text-white sm:text-5xl">Privacy Policy</h1>
        <div className="space-y-4 text-sm leading-relaxed text-stage-muted sm:text-base">
          <p>
            {appConfig.brandName} collects contact and commercial enquiry details (such as your
            name, email address, phone/WhatsApp number, city, and event or hardware
            requirements) solely to respond to quotations and coordinate event services.
          </p>
          <p>
            Public event availability calendars display only date availability status
            (Available or Unavailable) and never expose customer names, venues, or private
            enquiry records.
          </p>
          <p>
            We do not collect or process payment card details on this website. Commercial
            confirmations and advance verification are handled directly by our operations team.
          </p>
          <p>
            Studio SaaS workspaces, staff authentication, commercial SaaS enquiries, and guest
            photo galleries are operated on our dedicated software platform ({appConfig.saas.brandName})
            under its own{" "}
            <a
              href={appConfig.saas.privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Software Privacy Policy
            </a>
            .
          </p>
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            Owner Input Pending Before Final Publication: [Legal Entity Name], [Registered
            Business Address], [Privacy / Grievance Officer &amp; Contact Email], and [Data
            Retention Schedule].
          </p>
        </div>
      </article>
    </PublicLayout>
  );
}
