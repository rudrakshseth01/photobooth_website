import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { HardwareEnquiryForm } from "@/components/forms/HardwareEnquiryForm";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { publicApi } from "@/services/publicApi";

export function HardwareDetailPage() {
  const { slug = "" } = useParams();

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["public-hardware-product", slug],
    queryFn: () => publicApi.getHardwareProduct(slug),
    enabled: Boolean(slug),
  });

  const { data: allProducts } = useQuery({
    queryKey: ["public-hardware-products"],
    queryFn: publicApi.listHardwareProducts,
  });

  useDocumentMeta(
    product?.name || "Hardware Model",
    product?.tagline || "Photo booth hardware specifications and quote enquiry."
  );

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-36 space-y-12">
        <Link
          to="/hardware"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          Back to Hardware Lineup
        </Link>

        {isLoading ? <LoadingState label="Loading booth specifications..." /> : null}
        {isError || (!isLoading && !product) ? (
          <ErrorState message="This hardware model could not be found." />
        ) : null}

        {product ? (
          <>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-4">
                {product.images[0] ? (
                  <div className="overflow-hidden rounded-2xl border border-white/12 bg-stage-deep p-3">
                    <img
                      src={product.images[0].image_url}
                      alt={product.images[0].alt_text}
                      className="mx-auto max-h-[660px] w-full rounded-xl object-contain"
                    />
                  </div>
                ) : null}
              </div>

              <div className="lg:col-span-6 space-y-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
                  Hardware Model
                </p>
                <h1 className="font-display text-4xl text-white sm:text-5xl">
                  {product.name}
                </h1>
                {product.tagline ? (
                  <p className="text-base text-primary/90">{product.tagline}</p>
                ) : null}
                <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
                  {product.description}
                </p>

                {Object.keys(product.specifications).length > 0 ? (
                  <div className="rounded-2xl border border-white/12 bg-stage-card p-6">
                    <h2 className="font-display text-2xl text-white">Specifications</h2>
                    <dl className="mt-4 divide-y divide-white/10">
                      {Object.entries(product.specifications).map(([key, val]) => (
                        <div
                          key={key}
                          className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between"
                        >
                          <dt className="font-mono text-xs uppercase tracking-wider text-stage-muted">
                            {key}
                          </dt>
                          <dd className="text-sm text-white sm:text-right">{val}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {product.configurations.length > 0 ? (
                <div className="rounded-2xl border border-white/12 bg-stage-card p-6 space-y-3">
                  <h2 className="font-display text-2xl text-white">Configurations</h2>
                  <ul className="space-y-3 text-sm">
                    {product.configurations.map((cfg) => (
                      <li key={cfg.name} className="border-t border-white/10 pt-2 first:border-0 first:pt-0">
                        <p className="font-medium text-white">{cfg.name}</p>
                        <p className="text-xs text-stage-muted">{cfg.summary}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {product.accessories.length > 0 ? (
                <div className="rounded-2xl border border-white/12 bg-stage-card p-6 space-y-3">
                  <h2 className="font-display text-2xl text-white">Accessories</h2>
                  <ul className="space-y-2 text-sm text-stage-muted">
                    {product.accessories.map((acc) => (
                      <li key={acc} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span>{acc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="rounded-2xl border border-white/12 bg-stage-card p-6 space-y-3">
                <h2 className="font-display text-2xl text-white">Compatibility &amp; Support</h2>
                {product.software_compatibility ? (
                  <p className="text-sm text-stage-muted">{product.software_compatibility}</p>
                ) : null}
                <p className="text-xs text-stage-muted">
                  Physical bays accommodate DSLR/mirrorless cameras and DNP/Citizen printers. In
                  Frame The Fit Software, cameras connect via webcam-bridge software (no direct
                  USB tethering) and printing uses the host OS/browser print dialog (no native
                  in-app drivers).
                </p>
                {product.warranty_info ? (
                  <p className="text-xs text-white/75 pt-2 border-t border-white/10">
                    {product.warranty_info}
                  </p>
                ) : null}
                {product.customization_info ? (
                  <p className="text-xs text-white/75">{product.customization_info}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-6 pt-4">
              <h2 className="font-display text-3xl text-white">
                Request a Quote for {product.name}
              </h2>
              <HardwareEnquiryForm
                products={allProducts || [product]}
                defaultProduct={product}
                sourcePage={`/hardware/${product.slug}`}
              />
            </div>
          </>
        ) : null}
      </div>
    </PublicLayout>
  );
}
