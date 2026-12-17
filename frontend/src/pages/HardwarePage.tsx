import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Camera, Check, Cpu } from "lucide-react";
import { Link } from "react-router-dom";
import { HardwareEnquiryForm } from "@/components/forms/HardwareEnquiryForm";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateViews";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";
import { publicApi } from "@/services/publicApi";

const HARDWARE_FAQS: FaqItem[] = [
  {
    question: "Can I purchase a shell-only enclosure and use my own camera and printer?",
    answer:
      "Yes. All enclosures can be quoted as shell-only or as turnkey studio kits. Specify your existing camera, display, or printer model in the quote form.",
  },
  {
    question: "Are technical specifications and pricing finalized in the quotation?",
    answer:
      "Yes. Because configurations vary by camera bay, display size, thermal printer, and finish customization, exact pricing and build timelines are issued in your formal quotation.",
  },
  {
    question: "Do you ship photo booth hardware across India?",
    answer:
      "Yes. We ship across India in custom-fitted flight cases or crated packaging, with delivery city and state captured in your enquiry.",
  },
];

export function HardwarePage() {
  useDocumentMeta(
    "Photo Booth Hardware",
    "Commercial DSLR, portable, and mirror photo booth enclosures engineered for Indian event businesses and photography studios."
  );

  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["public-hardware-products"],
    queryFn: publicApi.listHardwareProducts,
  });

  return (
    <PublicLayout>
      <section className="stage-glow pt-28 pb-14 sm:pt-36 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
            Division 01 · Photo Booth Hardware
          </p>
          <h1 className="max-w-3xl font-display text-4xl leading-[1.06] text-white sm:text-5xl lg:text-6xl">
            Our Signature Photo Booth Enclosure.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-stage-muted sm:text-lg">
            Currently available in our flagship FTF Signature Oval Booth build—combining a
            sculpted gold-bezel frame, portrait touchscreen, upper camera bay, and rolling DNP
            printer stand for Indian event studios.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <a href="#hardware-quote">
                Request a Hardware Quote
                <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button asChild variant="secondaryDark">
              <Link to="/software">Compatible SaaS Software</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section className="border-t border-white/10 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              Current Model
            </p>
            <h2 className="font-display text-3xl text-white sm:text-4xl">
              Flagship Booth Hardware
            </h2>
          </div>

          {isLoading ? <LoadingState label="Loading hardware models..." /> : null}
          {isError ? (
            <ErrorState
              message="Unable to load hardware models."
              onRetry={() => refetch()}
            />
          ) : null}

          {!isLoading && !isError && products && products.length === 0 ? (
            <EmptyState
              title="Hardware Catalogue Updating"
              description="Our product catalogue is currently being updated. You can still submit a hardware quote enquiry below."
            />
          ) : null}

          {!isLoading && !isError && products && products.length === 1 ? (
            (() => {
              const product = products[0];
              const primaryImage =
                product.images.find((i) => i.is_primary) || product.images[0];
              return (
                <article className="grid grid-cols-1 overflow-hidden rounded-2xl border border-white/12 bg-stage-card lg:grid-cols-12">
                  <div className="bg-stage-deep p-4 lg:col-span-5 flex items-center justify-center">
                    {primaryImage ? (
                      <img
                        src={primaryImage.image_url}
                        alt={primaryImage.alt_text}
                        className="max-h-[540px] w-full rounded-xl object-contain"
                      />
                    ) : (
                      <div className="flex aspect-[3/4] w-full items-center justify-center text-stage-muted">
                        <Camera className="size-10" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-display text-3xl text-white">{product.name}</h3>
                        {product.tagline ? (
                          <p className="mt-2 text-sm leading-relaxed text-stage-muted sm:text-base">
                            {product.tagline}
                          </p>
                        ) : null}
                      </div>

                      {Object.keys(product.specifications).length > 0 ? (
                        <dl className="divide-y divide-white/10 border-t border-white/10 pt-3">
                          {Object.entries(product.specifications).map(([key, val]) => (
                            <div
                              key={key}
                              className="flex items-start justify-between gap-4 py-2.5 text-xs sm:text-sm"
                            >
                              <dt className="font-mono uppercase tracking-wider text-stage-muted">
                                {key}
                              </dt>
                              <dd className="text-right text-white/90">{val}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : null}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                      <Link
                        to={`/hardware/${product.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                      >
                        Full Specifications &amp; Options
                        <ArrowRight className="size-4" />
                      </Link>
                      <Button asChild size="sm">
                        <a href="#hardware-quote">Request Quote</a>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })()
          ) : null}

          {!isLoading && !isError && products && products.length > 1 ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              {products.map((product) => {
                const primaryImage =
                  product.images.find((i) => i.is_primary) || product.images[0];
                return (
                  <article
                    key={product.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-stage-card"
                  >
                    <div>
                      <div className="aspect-[3/4] overflow-hidden bg-stage-deep p-3">
                        {primaryImage ? (
                          <img
                            src={primaryImage.image_url}
                            alt={primaryImage.alt_text}
                            loading="lazy"
                            className="h-full w-full rounded-xl object-contain"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-stage-muted">
                            <Camera className="size-10" />
                          </div>
                        )}
                      </div>
                      <div className="p-6 space-y-4">
                        <div>
                          <h3 className="font-display text-2xl text-white">{product.name}</h3>
                          {product.tagline ? (
                            <p className="mt-1 text-sm text-stage-muted">{product.tagline}</p>
                          ) : null}
                        </div>

                        {Object.keys(product.specifications).length > 0 ? (
                          <dl className="divide-y divide-white/10 border-t border-white/10 pt-3">
                            {Object.entries(product.specifications)
                              .slice(0, 3)
                              .map(([key, val]) => (
                                <div
                                  key={key}
                                  className="flex items-start justify-between gap-4 py-2 text-xs"
                                >
                                  <dt className="font-mono uppercase tracking-wider text-stage-muted">
                                    {key}
                                  </dt>
                                  <dd className="text-right text-white/90">{val}</dd>
                                </div>
                              ))}
                          </dl>
                        ) : null}
                      </div>
                    </div>

                    <div className="border-t border-white/10 p-6 pt-4 flex items-center justify-between gap-3">
                      <Link
                        to={`/hardware/${product.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                      >
                        Full Specifications
                        <ArrowRight className="size-4" />
                      </Link>
                      <a
                        href="#hardware-quote"
                        className="font-mono text-xs uppercase tracking-wider text-white/75 hover:text-white"
                      >
                        Quote →
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      {/* Warm-Bone Customization & Compatibility */}
      <section className="bg-bone py-16 text-foreground sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
            <Cpu className="size-5 text-bronze" />
            <h3 className="font-display text-2xl">Physical Camera &amp; Printer Bays</h3>
            <p className="text-sm text-muted-foreground">
              The physical enclosure accommodates DSLR/mirrorless cameras, a portrait
              touchscreen, and a lower shelf sized for DNP or Citizen dye-sub thermal printers.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
            <Check className="size-5 text-bronze" />
            <h3 className="font-display text-2xl">Software Integration Scope</h3>
            <p className="text-sm text-muted-foreground">
              With {appConfig.saas.brandName}, DSLR cameras connect via standard webcam-bridge
              software (direct USB tethering is not implemented) and printers use the host OS or
              browser print dialog (no native in-app printer drivers).
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
            <Camera className="size-5 text-bronze" />
            <h3 className="font-display text-2xl">Bespoke Finishes</h3>
            <p className="text-sm text-muted-foreground">
              Custom powder-coating, studio logo engraving, and road-ready flight cases quoted on
              request.
            </p>
          </div>
        </div>
      </section>

      {/* Hardware Quote Form */}
      <section id="hardware-quote" className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              Commercial Quotation
            </p>
            <h2 className="font-display text-3xl text-white sm:text-4xl">
              Request a Hardware Quote
            </h2>
            <p className="text-sm text-stage-muted sm:text-base">
              Share your desired model, quantity, and delivery city in India. Our hardware team
              will respond with configuration options and formal pricing.
            </p>
          </div>

          <HardwareEnquiryForm products={products || []} sourcePage="/hardware" />
        </div>
      </section>

      <section className="border-t border-white/10 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
          <h2 className="font-display text-3xl text-white">Hardware FAQs</h2>
          <FaqAccordion items={HARDWARE_FAQS} surface="dark" />
        </div>
      </section>
    </PublicLayout>
  );
}
