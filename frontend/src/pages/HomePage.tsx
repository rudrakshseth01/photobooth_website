import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Camera,
  Check,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { appConfig } from "@/lib/config";
import { publicApi } from "@/services/publicApi";

const HOME_FAQS: FaqItem[] = [
  {
    question: "How are your three divisions structured?",
    answer:
      "Frame The Fit operates across Frame The Fit Hardware (commercial booth manufacturing and turnkey kits), Frame The Fit Software (our independently hosted SaaS platform at framethefitapp.vercel.app), and Frame The Fit Events (full-service photo booth rentals for weddings, corporate activations, and private celebrations in India).",
  },
  {
    question: "Does submitting a hardware or event enquiry confirm an order or date?",
    answer:
      "No. An enquiry initiates a commercial consultation. Hardware orders are finalized via formal quotation, and event dates are confirmed only after advance payment verification and written confirmation.",
  },
  {
    question: "Can I use your Photo Booth Software with third-party or custom hardware?",
    answer:
      "Yes. Our SaaS platform is independently hosted and supports standard browser/touchscreen studio workflows as well as our own anodized-aluminium booth enclosures.",
  },
  {
    question: "Which regions in India do you serve?",
    answer:
      "We ship hardware across India and deliver attended event services across major metropolitan and destination wedding hubs, subject to date and logistics confirmation.",
  },
];

export function HomePage() {
  useDocumentMeta(
    "Photo Booth Hardware, Software & Event Experiences",
    "Commercial photo booth hardware, Frame The Fit Software (SaaS), and luxury event photo booth services across India."
  );

  const {
    data: products,
    isLoading: productsLoading,
    isError: productsError,
  } = useQuery({
    queryKey: ["public-hardware-products"],
    queryFn: publicApi.listHardwareProducts,
  });

  const featuredProducts = (products || []).slice(0, 3);

  return (
    <PublicLayout>
      {/* 1. Hero */}
      <section className="stage-glow relative pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7 space-y-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
                Hardware · Software (SaaS) · Event Services
              </p>
              <h1 className="font-display text-4xl leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Create Experiences Worth Remembering.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-stage-muted sm:text-lg">
                Professional photo booth experiences, intelligent booth software and complete
                hardware solutions for modern events and photography businesses.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild>
                  <Link to="/hardware">
                    Explore Hardware
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="secondaryDark">
                  <Link to="/software">Discover Software</Link>
                </Button>
                <Button asChild variant="secondaryDark">
                  <Link to="/events">Book Event Services</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/12 bg-stage-deep shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
                <img
                  src="/images/ftf-signature-booth.jpg"
                  alt="FTF Signature Oval Photo Booth by Frame The Fit set up at a luxury gold-backdrop event"
                  className="aspect-[4/5] w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brand Introduction & 3. Three Business Divisions */}
      <section className="border-t border-white/10 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              One Parent Brand · Three Specialized Divisions
            </p>
            <h2 className="font-display text-3xl text-white sm:text-4xl">
              Built for studios, event agencies, and hosts who refuse ordinary setups.
            </h2>
            <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
              {appConfig.brandName} brings precision enclosure engineering, studio-grade booth
              software, and attended event hospitality together under one roof in India.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <article className="flex flex-col justify-between rounded-2xl border border-white/12 bg-stage-card p-7">
              <div className="space-y-4">
                <span className="inline-flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <Cpu className="size-5" aria-hidden="true" />
                </span>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                  Division 01
                </p>
                <h3 className="font-display text-2xl text-white">Frame The Fit Hardware</h3>
                <p className="text-sm leading-relaxed text-stage-muted">
                  Commercial-grade DSLR, portable, and mirror enclosures engineered for rapid
                  setup, clean cabling, and high-volume event durability.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/10">
                <Link
                  to="/hardware"
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  Explore Booth Models
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-2xl border border-white/12 bg-stage-card p-7">
              <div className="space-y-4">
                <span className="inline-flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <Layers className="size-5" aria-hidden="true" />
                </span>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                  Division 02
                </p>
                <h3 className="font-display text-2xl text-white">Frame The Fit Software</h3>
                <p className="text-sm leading-relaxed text-stage-muted">
                  Our dedicated multi-tenant SaaS division — powering studio consoles,
                  touchscreen kiosks, offline capture, and instant guest QR galleries.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={appConfig.saas.appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  Open SaaS Website
                  <ArrowUpRight className="size-4" />
                </a>
                <Link
                  to="/software"
                  className="font-mono text-xs text-stage-muted hover:text-white"
                >
                  Division Overview
                </Link>
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-2xl border border-white/12 bg-stage-card p-7">
              <div className="space-y-4">
                <span className="inline-flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                  Division 03
                </p>
                <h3 className="font-display text-2xl text-white">Frame The Fit Events</h3>
                <p className="text-sm leading-relaxed text-stage-muted">
                  Bespoke attended photo booth experiences for weddings, corporate galas, and
                  private celebrations with live availability checking.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/10">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  Check Event Availability
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Featured Hardware */}
      <section className="border-t border-white/10 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
                Featured Hardware
              </p>
              <h2 className="mt-2 font-display text-3xl text-white sm:text-4xl">
                Our Signature Event Booth
              </h2>
            </div>
            <Button asChild variant="secondaryDark" size="sm">
              <Link to="/hardware">View Hardware Details</Link>
            </Button>
          </div>

          {productsLoading ? <LoadingState label="Loading hardware catalogue..." /> : null}
          {productsError ? (
            <ErrorState message="Unable to load hardware catalogue right now." />
          ) : null}

          {!productsLoading && !productsError ? (
            featuredProducts.length === 1 ? (
              (() => {
                const product = featuredProducts[0];
                const primaryImage =
                  product.images.find((i) => i.is_primary) || product.images[0];
                return (
                  <Link
                    to={`/hardware/${product.slug}`}
                    className="group grid grid-cols-1 items-center overflow-hidden rounded-2xl border border-white/12 bg-stage-card transition-colors hover:border-primary/50 lg:grid-cols-12"
                  >
                    <div className="bg-stage-deep p-4 lg:col-span-5 flex items-center justify-center">
                      {primaryImage ? (
                        <img
                          src={primaryImage.image_url}
                          alt={primaryImage.alt_text}
                          loading="lazy"
                          className="max-h-[480px] w-full rounded-xl object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex aspect-[3/4] w-full items-center justify-center text-stage-muted">
                          <Camera className="size-10" />
                        </div>
                      )}
                    </div>
                    <div className="p-6 sm:p-10 lg:col-span-7 space-y-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                        Flagship Model
                      </p>
                      <h3 className="font-display text-3xl text-white sm:text-4xl">
                        {product.name}
                      </h3>
                      {product.tagline ? (
                        <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
                          {product.tagline}
                        </p>
                      ) : null}
                      <p className="pt-2 font-mono text-xs text-primary">
                        Inspect Full Specifications →
                      </p>
                    </div>
                  </Link>
                );
              })()
            ) : featuredProducts.length > 1 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {featuredProducts.map((product) => {
                  const primaryImage =
                    product.images.find((i) => i.is_primary) || product.images[0];
                  return (
                    <Link
                      key={product.id}
                      to={`/hardware/${product.slug}`}
                      className="group overflow-hidden rounded-2xl border border-white/12 bg-stage-card transition-colors hover:border-primary/50"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-stage-deep p-3">
                        {primaryImage ? (
                          <img
                            src={primaryImage.image_url}
                            alt={primaryImage.alt_text}
                            loading="lazy"
                            className="h-full w-full rounded-xl object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-stage-muted">
                            <Camera className="size-10" />
                          </div>
                        )}
                      </div>
                      <div className="p-6 space-y-2">
                        <h3 className="font-display text-2xl text-white">{product.name}</h3>
                        {product.tagline ? (
                          <p className="text-sm text-stage-muted line-clamp-2">
                            {product.tagline}
                          </p>
                        ) : null}
                        <p className="pt-2 font-mono text-xs text-primary">
                          Inspect Specifications →
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/12 bg-stage-card p-8 text-center text-sm text-stage-muted">
                Hardware models are managed from the commercial catalogue.{" "}
                <Link to="/hardware" className="text-primary underline">
                  Request a custom hardware quote
                </Link>
                .
              </div>
            )
          ) : null}
        </div>
      </section>

      {/* 5. Software Overview (Editorial Warm-Bone Contrast Block) */}
      <section className="bg-bone text-foreground py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-bronze">
                {appConfig.saas.brandName} · A Product of {appConfig.brandName}
              </p>
              <h2 className="font-display text-3xl text-foreground sm:text-4xl">
                Studio Cloud Console paired with an offline-ready Browser Kiosk.
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                Built for photo booth studios and event operators: manage studios, events,
                templates, and operators, continue capturing during venue Wi-Fi interruptions,
                and deliver guest photos through QR-based sharing.
              </p>
              <ul className="space-y-2.5 text-sm text-foreground">
                {[
                  "Manage studios, events, templates, and operators from one console",
                  "Create high-quality print layouts, GIFs, and custom event skins",
                  "Continue capturing offline and automatically sync when connectivity returns",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-bronze" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild>
                  <a href={appConfig.saas.appUrl} target="_blank" rel="noopener noreferrer">
                    Visit Software Website
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </Button>
                <Button asChild variant="secondaryLight">
                  <a href={appConfig.saas.featuresUrl} target="_blank" rel="noopener noreferrer">
                    Explore Features
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </Button>
                <Button asChild variant="secondaryLight">
                  <a href={appConfig.saas.demoUrl} target="_blank" rel="noopener noreferrer">
                    Book Software Demo
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <figure className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_12px_32px_-18px_rgba(0,0,0,0.22)]">
                <img
                  src="/images/saas-studio-console.png"
                  alt="Frame The Fit Software Studio Cloud Console showing event status, camera readiness, and operator quick actions"
                  loading="lazy"
                  className="w-full h-auto block"
                />
                <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted px-4 py-2.5 text-xs text-muted-foreground">
                  <span>Frame The Fit Software — Studio Cloud Console</span>
                  <span className="font-mono text-[11px] text-bronze">framethefitapp.vercel.app</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Event Services & 7. Why Choose Us */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <figure className="overflow-hidden rounded-2xl border border-white/12 bg-stage-deep">
                <img
                  src="/images/saas-kiosk-review.png"
                  alt="Frame The Fit live guest kiosk screen displaying a wedding 2x6 keepsake strip, single-photo retake, and instant QR delivery"
                  loading="lazy"
                  className="w-full h-auto block"
                />
                <figcaption className="flex items-center justify-between border-t border-white/10 bg-black/50 px-4 py-2.5 text-xs text-stage-muted">
                  <span>Custom 2×6 Keepsake Strips &amp; Instant Guest QR Delivery</span>
                  <span className="font-mono text-[11px] text-primary">On-Site Experience</span>
                </figcaption>
              </figure>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
                Frame The Fit Events · India
              </p>
              <h2 className="font-display text-3xl text-white sm:text-4xl">
                Attended photo booth hospitality for weddings &amp; corporate galas.
              </h2>
              <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
                From multi-day destination weddings to flagship brand launches, our team handles
                delivery, setup, lighting, on-site attendants, and custom print strips.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/events/availability">
                    <Calendar className="size-4" />
                    Check Availability
                  </Link>
                </Button>
                <Button asChild variant="secondaryDark">
                  <Link to="/events">Explore Event Services</Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-12 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "End-to-End Accountability",
                body: "Because we build our own enclosures, run our own software, and operate live events, every component is field-tested.",
              },
              {
                icon: Camera,
                title: "Studio-Grade Aesthetics",
                body: "No plastic kiosks or harsh flash. Warm diffused lighting, clean cable routing, and editorial print layouts.",
              },
              {
                icon: Check,
                title: "Transparent Commercial Process",
                body: "Clear hardware quotations, live IST date availability checks, and verified written booking confirmations.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-3">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                  <h3 className="font-display text-2xl text-white">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-stage-muted">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. How Our Solutions Work */}
      <section className="border-t border-white/10 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-xl space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              Workflow
            </p>
            <h2 className="font-display text-3xl text-white sm:text-4xl">
              How Our Commercial Process Works
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
            {[
              {
                step: "01",
                title: "Select Division",
                desc: "Choose Hardware purchase, SaaS software access, or Event Services.",
              },
              {
                step: "02",
                title: "Submit Enquiry",
                desc: "Share your city, event date, or booth configuration and receive a reference ID.",
              },
              {
                step: "03",
                title: "Consultation & Quote",
                desc: "Our team verifies technical fit or date availability and sends a formal quote.",
              },
              {
                step: "04",
                title: "Confirmation & Delivery",
                desc: "Bookings or builds proceed only after verified advance and written confirmation.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-white/12 bg-stage-card p-6 space-y-2"
              >
                <span className="font-mono text-xs text-primary">{s.step}</span>
                <h3 className="font-display text-2xl text-white">{s.title}</h3>
                <p className="text-sm text-stage-muted">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FAQs */}
      <section className="border-t border-white/10 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-8">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              Frequently Asked Questions
            </p>
            <h2 className="font-display text-3xl text-white sm:text-4xl">
              Clarity Before You Enquire
            </h2>
          </div>
          <FaqAccordion items={HOME_FAQS} surface="dark" />
        </div>
      </section>

      {/* 11. Contact CTA */}
      <section className="border-t border-white/10 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="glass-panel-gold rounded-2xl bg-stage-card p-8 text-center sm:p-12 space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              Ready to Begin
            </p>
            <h2 className="font-display text-3xl text-white sm:text-4xl">
              Enquire for Hardware, Event Dates, or Software
            </h2>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-stage-muted sm:text-base">
              Reach our commercial team for booth quotations and event availability, or launch the
              dedicated SaaS portal for studio demos and onboarding.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button asChild>
                <Link to="/contact">Hardware &amp; Event Enquiry</Link>
              </Button>
              <Button asChild variant="secondaryDark">
                <Link to="/events/availability">Check Event Dates</Link>
              </Button>
              <Button asChild variant="secondaryDark">
                <a href={appConfig.saas.demoUrl} target="_blank" rel="noopener noreferrer">
                  Book Software Demo
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
