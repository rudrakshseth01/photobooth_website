import { AlertCircle, Check, Copy, Loader2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { EnquirySubmissionReceipt } from "@/types/api";

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <Loader2 className="size-7 animate-spin text-primary" aria-hidden="true" />
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-stage-muted">{label}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  surface = "dark",
}: {
  message: string;
  onRetry?: () => void;
  surface?: "dark" | "light";
}) {
  return (
    <div
      role="alert"
      className={
        surface === "dark"
          ? "rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-200"
          : "rounded-2xl border border-rose-600/25 bg-rose-50 p-6 text-rose-900"
      }
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="space-y-3">
          <p className="text-sm">{message}</p>
          {onRetry ? (
            <Button
              type="button"
              size="sm"
              variant={surface === "dark" ? "secondaryDark" : "secondaryLight"}
              onClick={onRetry}
            >
              Try Again
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  surface = "dark",
}: {
  title: string;
  description: string;
  action?: ReactNode;
  surface?: "dark" | "light";
}) {
  return (
    <div
      className={
        surface === "dark"
          ? "rounded-2xl border border-white/12 bg-white/[0.03] p-10 text-center"
          : "rounded-2xl border border-border bg-card p-10 text-center"
      }
    >
      <h3 className="font-display text-2xl">{title}</h3>
      <p
        className={
          surface === "dark"
            ? "mx-auto mt-2 max-w-md text-sm text-stage-muted"
            : "mx-auto mt-2 max-w-md text-sm text-muted-foreground"
        }
      >
        {description}
      </p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ReceiptCard({
  receipt,
  onReset,
}: {
  receipt: EnquirySubmissionReceipt;
  onReset?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receipt.reference_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-500/25 bg-stage-card p-8 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
        <Check className="size-8" aria-hidden="true" />
      </div>
      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
        Enquiry Confirmed
      </p>
      <h3 className="mt-2 font-display text-3xl text-stage-foreground">
        Thank You for Reaching Out
      </h3>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-stage-muted">
        {receipt.message}
      </p>

      <div className="mx-auto mt-6 flex max-w-sm items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/5 px-4 py-3">
        <div className="text-left">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-stage-muted">
            Reference Number
          </span>
          <span className="font-mono text-sm font-medium text-white tabular-nums">
            {receipt.reference_number}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 font-mono text-xs text-white/85 hover:bg-white/10"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              Copy
            </>
          )}
        </button>
      </div>

      {onReset ? (
        <div className="mt-6">
          <Button type="button" variant="secondaryDark" size="sm" onClick={onReset}>
            Submit Another Enquiry
          </Button>
        </div>
      ) : null}
    </div>
  );
}
