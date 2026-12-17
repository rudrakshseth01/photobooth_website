import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { appConfig } from "@/lib/config";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { to: "/hardware", label: "Hardware" },
  { to: "/software", label: "Software" },
  { to: "/events", label: "Events" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden bg-stage text-stage-foreground flex flex-col">
      <header className="fixed inset-x-0 top-3 z-40 mx-auto max-w-6xl px-4 sm:top-4">
        <div className="flex items-center justify-between rounded-2xl border border-white/12 bg-stage/90 px-4 py-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-5">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt={`${appConfig.brandName} logo`}
              className="h-9 w-auto rounded-lg border border-primary/35 bg-[#0B0805] object-contain px-1.5 py-1"
            />
            <span className="leading-tight">
              <span className="block font-display text-lg text-white">
                {appConfig.brandName}
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-stage-muted">
                Hardware · Software · Events
              </span>
            </span>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "text-sm transition-colors",
                    isActive ? "text-primary font-medium" : "text-white/75 hover:text-white"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild size="sm" className="hidden sm:inline-flex rounded-xl">
              <Link to="/contact">
                Enquire
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>

            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  className="inline-flex size-11 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-white md:hidden"
                >
                  <Menu className="size-5" aria-hidden="true" />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
                <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[290px] flex-col border-l border-white/12 bg-stage p-6 text-stage-foreground shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <Dialog.Title className="font-display text-xl text-white">
                      {appConfig.brandName}
                    </Dialog.Title>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close navigation menu"
                        className="inline-flex size-10 items-center justify-center rounded-lg border border-white/12 text-white/80"
                      >
                        <X className="size-4" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <nav className="mt-6 flex flex-col gap-1">
                    <Link
                      to="/"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-white/85 hover:bg-white/5"
                    >
                      Home
                    </Link>
                    {NAV_LINKS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-white/85 hover:bg-white/5"
                      >
                        {item.label}
                      </Link>
                    ))}
                    <Link
                      to="/events/availability"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center rounded-xl px-3 text-sm text-white/85 hover:bg-white/5"
                    >
                      Event Availability
                    </Link>
                  </nav>

                  <div className="mt-auto pt-6 border-t border-white/10">
                    <Button asChild className="w-full">
                      <Link to="/contact" onClick={() => setMobileOpen(false)}>
                        Request a Quote
                      </Link>
                    </Button>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/10 bg-black/35">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt={`${appConfig.brandName} logo`}
                  className="h-8 w-auto rounded-lg border border-primary/35 bg-[#0B0805] object-contain px-1.5 py-0.5"
                />
                <span className="font-display text-xl text-white">
                  {appConfig.brandName}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-stage-muted">
                Photo booth hardware engineering, intelligent booth software, and curated
                event photography experiences across India.
              </p>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                Divisions
              </p>
              <ul className="mt-4 space-y-2 text-sm text-stage-muted">
                <li>
                  <Link to="/hardware" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    Frame The Fit Hardware
                  </Link>
                </li>
                <li>
                  <Link to="/software" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    Frame The Fit Software
                  </Link>
                </li>
                <li>
                  <a
                    href={appConfig.saas.appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1 text-primary/90 hover:text-primary"
                  >
                    Launch SaaS Portal
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <Link to="/events" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    Frame The Fit Events
                  </Link>
                </li>
                <li>
                  <Link to="/events/availability" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    Event Availability Calendar
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                Company
              </p>
              <ul className="mt-4 space-y-2 text-sm text-stage-muted">
                <li>
                  <Link to="/about" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    Contact &amp; Enquiries
                  </Link>
                </li>
                <li>
                  <Link to="/admin/login" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    Commercial Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                Legal &amp; Region
              </p>
              <ul className="mt-4 space-y-2 text-sm text-stage-muted">
                <li>
                  <Link to="/privacy-policy" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms-and-conditions" className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-white">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li className="pt-2 font-mono text-xs text-white/50">
                  India · IST (Asia/Kolkata)
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-stage-muted sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} {appConfig.brandName}. All rights reserved.</p>
            <p className="font-mono">Enquiries do not constitute confirmed bookings.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
