# Cross-Website Brand, Product & Customer-Journey Synchronization Audit
**Frame The Fit Parent Website (`https://framethefit.vercel.app/`) + Frame The Fit SaaS (`https://framethefitapp.vercel.app/`)**  
**Audit Date:** 2026-12-17  
**Audit Mode:** Strictly Read-Only (zero source, schema, or deployment changes)

---

## 1. Executive Verdict

Both websites already share the same **Luxury Noir + Ink-on-Bone Editorial** visual identity and cleanly separate the parent commercial business from the multi-tenant SaaS application. The SaaS site (`framethefitapp.vercel.app`) already identifies itself as **"Frame The Fit Software — A product of Frame The Fit"** and links back to `framethefit.vercel.app/hardware`, `/events`, `/privacy-policy`, and `/terms-and-conditions`.

However, commercial-language vs. technical-depth boundaries, hardware-to-SaaS driver caveats, draft legal placeholders, and dual parent Vercel aliases (`framethefit.vercel.app` vs `photoboothwebsite.vercel.app`) need targeted alignment before public launch.

| Dimension | Score (/10) | Rationale |
|---|---|---|
| Brand consistency | **8.5 / 10** | Both sites use `Frame The Fit`, the gold `FTF` monogram, and clear division naming (`Frame The Fit` vs `Frame The Fit Software`). Slight drift in `/software` copy (`Frame The Fit` vs `Frame The Fit Software`) and blank parent contact details. |
| Visual consistency | **9.0 / 10** | Both share `#110C07` dark stage, `#FCFAF6`/`#F4F1EA` bone surfaces, `#D6A957`/`#B38A48`/`#7A5B14` gold/bronze accents, `Instrument Serif` (400), `Outfit`, and `JetBrains Mono`. |
| Product positioning | **8.0 / 10** | Three divisions are clearly separated. Parent `/software` still repeats low-level implementation terms (`IndexedDB`, `Canvas 2D`) instead of high-level commercial benefits. |
| Feature-claim accuracy | **7.5 / 10** | SaaS `/features` is transparently honest about DSLR webcam-bridge & OS print-dialog boundaries; Parent `/hardware` and `seed.py` imply seamless DSLR/DNP compatibility without stating the bridge/OS-dialog boundary. |
| Customer journey | **8.5 / 10** | Hardware, Event Services, and SaaS journeys are cleanly routed without cross-pollination. Demo CTA defaults to SaaS `/contact?category=demo`, which works, though Parent `/contact` lacks a software-enquiry option if someone stays on Parent. |
| Navigation | **8.5 / 10** | All inspected public routes on both domains return `HTTP 200` and cross-link properly. |
| SEO and trust | **6.0 / 10** | SaaS legal pages contain `[Owner Input Required]` draft brackets; Parent contact details are blank; Parent `index.html` lacks `<link rel="canonical">` and JSON-LD; two live Parent Vercel URLs (`framethefit.vercel.app` & `photoboothwebsite.vercel.app`) risk duplicate indexing. |
| Technical separation | **9.5 / 10** | Separate repos, separate databases, zero SaaS backend/auth/tenant code in Parent, external `VITE_SAAS_*` URL integration only. |

---

## 2. Parent Website Page-by-Page Audit (`https://framethefit.vercel.app/`)

All 11 public routes + `robots.txt` + `sitemap.xml` + `/api/health` + public `/api/v1/*` endpoints returned **HTTP 200**.

| Page / Route | Current State | What Works | What Is Inconsistent / Needs Improvement | Priority |
|---|---|---|---|---|
| `/` (`HomePage.tsx`) | Live, renders `FTF Signature Oval Booth` from Supabase | Clear 3-division framing, warm-bone SaaS contrast block, zero fabricated testimonials | Software Overview repeats `IndexedDB` / `Canvas compositing` jargon; uses Unsplash stock hero/event photos | P1 |
| `/hardware` (`HardwarePage.tsx`) | Live, loads 1 published product from Supabase | Full uncropped booth photo (`object-contain`), clean specs, `HardwareEnquiryForm` with Zod + honeypot | Compatibility card (`DSLR/mirrorless` & `dye-sub thermal printers`) omits SaaS webcam-bridge & OS print-dialog boundary | P0 |
| `/hardware/:slug` (`HardwareDetailPage.tsx`) | Live (`/hardware/ftf-signature-oval-booth`) | Full booth photo, spec matrix, configurations, pre-selected quote form | `warranty_info` / `customization_info` are generic placeholders; same DSLR/DNP bridge clarification needed | P0 |
| `/software` (`SoftwarePage.tsx`) | Live, marketing-only with `saas-kiosk-review.png` | Clear external CTAs to `framethefitapp.vercel.app`, `/signup`, `/login`, `/pricing`, `/contact?category=demo` | Duplicates SaaS `/features` technical wording (`IndexedDB`, `Canvas 2D`, `7-day soft-delete`) instead of concise commercial positioning | P1 |
| `/software/apply` (`SoftwareApplyPage.tsx`) | Live portal handoff page | Zero fake local signup; cleanly directs to `framethefitapp.vercel.app/signup`, `/login`, `/contact?category=demo` | Works as designed | P2 |
| `/events` (`EventsPage.tsx`) | Live, IST calendar + `EventEnquiryForm` | Privacy-safe calendar (`Available`/`Unavailable` only), clear "enquiry is not a reservation" rule | Uses Unsplash stock photo; lacks real event portfolio photos & starting package guidance when ready | P2 |
| `/events/availability` (`EventsAvailabilityPage.tsx`) | Live dedicated calendar + enquiry page | Clickable available dates populate form; strict IST & Zod validation | Works as designed | P2 |
| `/about` (`AboutPage.tsx`) | Live | Concise 3-division summary | Generic copy; can reference Indian studio/event focus and link to `/hardware`, `/software`, `/events` | P2 |
| `/contact` (`ContactPage.tsx`) | Live Hardware + Event enquiry tabs | Switches cleanly between Hardware Quote and Event Services Enquiry | Email/Phone/Location cards are hidden because `site-config` is blank; no "Software Demo" shortcut for visitors who land on `/contact` | P1 |
| `/privacy-policy` & `/terms-and-conditions` | Live | Accurately reflects enquiry-only / non-reservation / no-card-data rules | Missing legal entity name, registered address, and grievance contact email | P0 |
| SEO (`index.html`, `sitemap.xml`, `robots.txt`) | Live | `sitemap.xml` uses `https://framethefit.vercel.app/*`; `robots.txt` blocks `/admin/` | Missing `<link rel="canonical">`, JSON-LD structured data, and `photoboothwebsite.vercel.app` canonicalization | P2 |

---

## 3. SaaS Website Page-by-Page Audit (`https://framethefitapp.vercel.app/`)

Public marketing routes (`/`, `/features`, `/pricing`, `/contact`, `/signup`, `/privacy`, `/terms`) returned **HTTP 200** with SSR HTML. Protected/app routes (`/login`, `/admin`, `/gallery`) returned **HTTP 200** (client-rendered auth/console shells); `/activation` and `/join` returned **HTTP 404** (SaaS footer links to `/onboarding` and `/#guest-entry` instead).

| Page / Route | Current State | What Works | What Is Inconsistent / Needs Improvement | Priority |
|---|---|---|---|---|
| `/` (`Frame The Fit Software`) | Live | Clearly states `"Frame The Fit Software — A product of Frame The Fit"`, showcases Studio Cloud + Kiosk OS + QR delivery | Uses `/images/ftf-logo.png` (verify visual parity with Parent `/logo.png`) | P1 |
| `/features` | Live | Exhaustive, honest **Technical Transparency** section explicitly stating what is production-ready vs. partial/not included | Keep as the single source of truth for technical boundaries | P2 |
| `/pricing` | Live (`Enquiry-Led`) | Clear custom studio quote positioning matching Parent `/software` FAQ | None | P2 |
| `/contact` | Live (`?category=demo` / `pricing` / `product`) | Clearly distinguishes pre-sales enquiries from Studio Account Applications (`/signup`) | Add footer/sidebar link to Parent `/contact` for Hardware or Event enquiries | P1 |
| `/signup` | Live (`Apply for a Studio Account`) | Manual review workflow, clear warning not to submit tenant apps for pre-sales questions | None | P2 |
| `/login`, `/admin`, `/gallery` | Auth-gated / app shells (`HTTP 200`) | Excluded from `robots.txt` | Keep excluded from search indexing | P2 |
| `/privacy` & `/terms` | Live **Drafts** | Cross-links to Parent `/privacy-policy` and `/terms-and-conditions` | Contains `[Legal Entity Name — Owner Input Required]`, `[Registered Business Address]`, `[Privacy / Grievance Contact Email]` | P0 |

### Verified SaaS Capability Classification (Source: Live `framethefitapp.vercel.app/features`)
- **Production-Ready:** Multi-tenant workspaces (`Owner`, `Admin`, `Operator`), event lifecycle (`Draft`–`Archived` + 7-day Trash), separated Blueprints & Event Skins, 300 DPI client-side Canvas 2D compositing, Photo/GIF/Boomerang modes, single-photo retakes, theme switching, offline IndexedDB capture & auto-sync outbox, 15-min device pairing codes, 6-digit Attendant PIN, instant QR/mobile share links, webcams/DSLR via webcam-bridge software, browser/OS print dialog.
- **Partially Implemented / Not Operational:** Timed share-link expiration & automatic background media cleanup (settings visible without active purge scheduler).
- **Not Implemented:** Direct in-app USB DSLR tethering (`gPhoto2`/`digicamcontrol`), direct DNP/Citizen thermal printer drivers, AI face recognition, generative filters, automated email/WhatsApp dispatch.

---

## 4. Cross-Website Comparison Matrix

| Subject | Parent Website (`framethefit.vercel.app`) | SaaS Website (`framethefitapp.vercel.app`) | Recommended Alignment |
|---|---|---|---|
| Company identity | `Frame The Fit` (Hardware, Software, Events) | `Frame The Fit Software — A product of Frame The Fit` | Aligned. Keep `Frame The Fit` as parent, `Frame The Fit Software` as SaaS division. |
| Software product name | `Frame The Fit Software` / `Studio Cloud & Kiosk OS` | `Frame The Fit Software` / `Studio Cloud & Kiosk OS` | Aligned. |
| SaaS target audience | Modern event studios & photo booth businesses | Independent photo booth operators, studios & event teams | Aligned. |
| Hardware offering | Full division (`FTF Signature Oval Booth`) | Footer links to Parent `/hardware` | Aligned. |
| Event services | Full division + IST availability calendar | Footer links to Parent `/events` | Aligned. |
| Offline functionality | Mentions `IndexedDB` & `auto-sync outbox` | Details `IndexedDB`, content-addressed cache & revision sync | Simplify Parent copy to *"works offline during venue Wi-Fi drops and syncs automatically on reconnect"*. |
| Camera support | `seed.py` & `/hardware`: `DSLR / Mirrorless Camera Mount` | Explicitly clarifies: webcams or DSLR via webcam-bridge software; no direct USB tethering | **Align (P0):** Clarify on Parent `/hardware` that DSLR integration with Frame The Fit Software uses webcam-bridge software. |
| Printing support | `/hardware`: `DNP Dye-Sub Thermal Printer` | Explicitly clarifies: host browser/OS print dialog; no direct DNP/Citizen drivers | **Align (P0):** Clarify on Parent `/hardware` that DNP printers operate via host OS/browser print dialog. |
| Template capabilities | `2×6`, `4×6`, `300 DPI Canvas compositing` | Blueprints vs. Event Skins, `2×6`, `4×6`, `GIF`, `300 DPI` | Simplify Parent copy to benefit-led template & instant print/GIF framing. |
| QR sharing | `Instant QR & mobile share links` | Persistent share link per session, QR, local Wi-Fi delivery | Aligned. |
| AI capabilities | Not mentioned | Explicitly states AI face recognition & generative filters are not included | Aligned (keep absent on Parent). |
| Pricing model | Hardware: quote-led; SaaS: enquiry-led | Enquiry-led custom studio quote | Aligned. |
| Onboarding process | Links to SaaS `/signup` | Manual review before tenant provisioning | Aligned. |
| Demo booking | Links to SaaS `/contact?category=demo` | `/contact?category=demo` | Aligned. |
| Contact information | Blank (`CONTACT_EMAIL`/`PHONE`/`LOCATION` empty) | Contact form only; no public email/phone shown | **Align (P1):** Populate one official `hello@framethefit.in` / commercial contact once ready. |
| Legal identity | Concise policy, no entity name/address | Draft policy with `[Owner Input Required]` brackets | **Align (P0):** Finalize legal entity name, address, and grievance email on both sites. |

---

## 5. Recommended Brand Architecture

- **Parent Brand:** **Frame The Fit** (`framethefit.in` future canonical domain)
  - **Division 1:** **Frame The Fit Hardware** (`/hardware`) — Physical booth enclosures & turnkey kits.
  - **Division 2:** **Frame The Fit Software** (`/software` → `app.framethefit.in`) — Multi-tenant Studio Cloud & Kiosk OS.
  - **Division 3:** **Frame The Fit Event Services** (`/events`) — Attended photo booth rentals in India.
- **Shared Visual Language:** Keep `#110C07` dark stage, `#FCFAF6`/`#F4F1EA` bone surfaces, `#D6A957`/`#B38A48`/`#7A5B14` gold/bronze tokens, `Instrument Serif` (400 only), `Outfit`, `JetBrains Mono`, and the `FTF` gold monogram. Parent remains editorial/photography-led; SaaS retains technical UI/screenshots.

---

## 6. Recommended Content Changes

1. **Parent `/hardware` & `seed.py` (P0):** Update `software_compatibility` and the Hardware compatibility card to state: *"Works with Frame The Fit Software in the browser—connect DSLR/mirrorless cameras via standard webcam-bridge software and print to DNP thermal printers through the host OS/browser print dialog."*
2. **Parent `/software` & `/` Software Overview (P1):** Replace developer terms (`IndexedDB`, `Canvas 2D`, `7-day soft-delete`) with commercial benefits (*"Keep shooting even if venue Wi-Fi drops, render 300 DPI print strips & GIFs right in the browser, and deliver instant QR galleries"*), linking to `framethefitapp.vercel.app/features` for technical specs.
3. **Parent & SaaS Legal Pages (P0):** Replace `[Owner Input Required]` brackets on SaaS `/privacy` & `/terms` and add the same legal entity name, registered address, and grievance email to Parent `/privacy-policy` & `/terms-and-conditions`.

---

## 7. Navigation & Customer-Journey Changes

- **Hardware Buyer:** `Parent /` → `/hardware` → `/hardware/:slug` → Hardware Quote Form → `POST /api/v1/public/enquiries/hardware` → Admin follow-up. *(Working)*
- **Event Customer:** `Parent /` → `/events` → `/events/availability` → Event Enquiry Form → `POST /api/v1/public/enquiries/events` → Admin Hold & Advance Verification → Confirmed Booking. *(Working)*
- **SaaS Customer:** `Parent /` → `/software` → `framethefitapp.vercel.app` (`/features`, `/pricing`, `/contact?category=demo`, `/signup`, `/login`). *(Working)*
- **Recommended Small Fixes:**
  - On Parent `/contact`, add a small note/link: *"Looking for Photo Booth Software (SaaS)? Book a demo or apply at Frame The Fit Software →"*.
  - On SaaS `/contact`, add a small note/link: *"Looking to buy hardware or book an event booth? Visit Frame The Fit Hardware or Event Services →"*.

---

## 8. Technical & SEO Changes

- **Domain Architecture (Future):**
  - `framethefit.in` (and `www.framethefit.in` redirect) → Parent Website + `/api/v1/*`
  - `app.framethefit.in` → SaaS Website & App
  - Keep separate databases, auth cookies (`pb_admin_session` vs Supabase Auth), and repositories.
- **Parent Repo SEO:**
  - Add `<link rel="canonical">` per route in `useDocumentMeta.ts` using `appConfig.siteUrl`.
  - Add `Organization` JSON-LD structured data in `frontend/index.html`.
  - Configure `photoboothwebsite.vercel.app` to redirect to `framethefit.vercel.app` (or set `VITE_SITE_URL=https://framethefit.vercel.app`) to prevent duplicate indexing.

---

## 9. Prioritized Implementation Plan

### P0 (Trust, Accuracy & Legal Blockers)
- **Parent Repo:** Clarify DSLR webcam-bridge & OS print-dialog compatibility on `/hardware` (`HardwarePage.tsx` + `seed.py` / DB record); add real legal entity & grievance contact details to `/privacy-policy` and `/terms-and-conditions`.
- **SaaS Repo:** Complete `[Owner Input Required]` legal entity, address, grievance email, and retention fields on `/privacy` and `/terms`.

### P1 (Brand & Content Synchronization)
- **Parent Repo:** Simplify technical jargon on `/software` & `/` Software Overview into commercial benefit language; add a Software Demo cross-link on `/contact`; populate official `CONTACT_EMAIL` / `CONTACT_PHONE` / `BUSINESS_LOCATION` when ready.
- **SaaS Repo:** Add a cross-link on `/contact` pointing Hardware & Event buyers back to `framethefit.vercel.app/hardware` and `/events`; ensure `/images/ftf-logo.png` matches Parent `/logo.png`.

### P2 (SEO & Polish)
- **Parent Repo:** Add `<link rel="canonical">` in `useDocumentMeta.ts`, JSON-LD in `index.html`, and redirect `photoboothwebsite.vercel.app` → `framethefit.vercel.app`; complete Admin Product Edit UI & Hold-to-Booking modal.
- **SaaS Repo:** Keep `/admin`, `/login`, `/gallery`, `/booth` disallowed in `robots.txt` (already done).

---

## 10. Implementation Prompts

### A. Prompt for the Parent-Company Website CLI (`photobooth_website`)
> Read `AGENTS.md`, `PROJECT_STATUS.md`, `ARCHITECTURE.md`, and `docs/audits/CROSS_WEBSITE_BRAND_AND_PRODUCT_SYNC_AUDIT.md`. Implement the Parent-repo P0–P2 items from the audit without touching `https://framethefitapp.vercel.app/`:
> 1. Clarify in `frontend/src/pages/HardwarePage.tsx` and `backend/scripts/seed.py` that DSLR cameras connect to Frame The Fit Software via standard webcam-bridge software and DNP thermal printers print via the host OS/browser print dialog (no native in-app USB drivers).
> 2. Refine `frontend/src/pages/SoftwarePage.tsx` and the Software Overview section of `frontend/src/pages/HomePage.tsx` to use accessible commercial benefit language while linking to `framethefitapp.vercel.app/features` for technical specifications.
> 3. Add a cross-link banner on `frontend/src/pages/ContactPage.tsx` directing SaaS pre-sales/onboarding visitors to `appConfig.saas.demoUrl` / `appConfig.saas.signupUrl`.
> 4. Add `<link rel="canonical">` management to `frontend/src/hooks/useDocumentMeta.ts` using `appConfig.siteUrl`, and update `frontend/src/pages/PrivacyPolicyPage.tsx` and `TermsPage.tsx` once legal entity details are provided.
> 5. Run `npm run lint`, `npm run test`, `npm run build`, and `pytest -v`, and update `PROJECT_STATUS.md` and `CHANGELOG.md`.

### B. Prompt for the SaaS Website CLI (`framethefitapp`)
> You are working in the **Frame The Fit Software** SaaS repository (`https://framethefitapp.vercel.app/`). Keep all technical separation from the parent website (`https://framethefit.vercel.app/`):
> 1. Verify the header/footer logo (`/images/ftf-logo.png`) matches the parent `FTF` gold monogram and maintains `"Frame The Fit Software — A product of Frame The Fit"` branding.
> 2. On the SaaS `/contact` page, add a concise cross-link directing Hardware buyers to `https://framethefit.vercel.app/hardware` and Event rental enquiries to `https://framethefit.vercel.app/events`.
> 3. Replace all `[Owner Input Required]` bracketed placeholders on `/privacy` and `/terms` with the confirmed legal entity name, registered business address, grievance email, and retention schedule, matching the Parent Privacy Policy and Terms & Conditions.
> 4. Keep `/features` Technical Transparency boundaries intact and run your full type-check, test, and build suite.

---

## 11. Phase 6 Parent-Repo Implementation Status (2026-12-17)
- **Completed in Parent Repo:**
  - Hardware physical vs. software driver boundary wording (`HardwarePage.tsx`, `HardwareDetailPage.tsx`, `seed.py`).
  - Parent software benefit language + `Explore Features` links (`SoftwarePage.tsx`, `HomePage.tsx`).
  - Integrated `Frame The Fit Software` cross-navigation card (`ContactPage.tsx`) and unified division naming (`AboutPage.tsx`).
  - Per-route `<link rel="canonical">` (`useDocumentMeta.ts`) and `Organization` JSON-LD (`index.html`).
  - Explicit pending owner-input legal notices (`PrivacyPolicyPage.tsx`, `TermsPage.tsx`).
- **Pending Manual Action:** Update `software_compatibility` on the already-published `ftf-signature-oval-booth` row in live Supabase Postgres; configure `photoboothwebsite.vercel.app` → `framethefit.vercel.app` redirect in Vercel Domains; supply owner legal entity/contact details.
