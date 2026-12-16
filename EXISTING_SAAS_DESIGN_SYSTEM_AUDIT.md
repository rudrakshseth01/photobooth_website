# Existing Photo Booth SaaS — UI/UX & Design System Audit

**Product Audited:** Moment Maker Pro / Aperture Booth (`booth-masterpiece`)
**Audit Purpose:** Extract the verified design language, CSS tokens, typography, component system, layout patterns, visual assets, and responsive architecture of the existing SaaS application so a **separate parent-brand React + TypeScript + Tailwind CSS (+ FastAPI) marketing website** covering **Hardware**, **Software (SaaS)**, and **Event Services** looks unmistakably like the same company without sharing code dependencies.
**Strict Scope:** Read-only architectural extraction. Zero source edits, zero refactors, zero dependency additions.

---

## 1. Executive Summary

### Overall Visual Character: **"Luxury Noir + Ink-on-Bone Editorial"**
Moment Maker Pro uses a high-contrast dual-surface aesthetic intentionally split by operating context:
- **Public Marketing, Guest Kiosk (`/booth`), Auth (`/login`, `/signup`), and Guest Sharing (`/gallery`, `/s/$shareId`):** Deep obsidian/charcoal stages (`--stage`: `oklch(0.16 0.014 70)` / `#110C07`), subtle champagne-gold radial atmospheric top glows, frosted glass borders (`border-white/12`, `bg-white/[0.03]` or `glass-panel`), serif editorial headlines (**Instrument Serif**), clean geometric body copy (**Outfit**), monospace metadata pills (**JetBrains Mono**), and warm champagne-gold primary CTAs (`oklch(0.66 0.098 78)` / `#B38A48` -> `#DCAF61` in dark tokens).
- **Studio Back-Office (`/admin/*`) & Platform Admin (`/platform/*`):** Crisp warm-bone paper canvas (`--background`: `oklch(0.985 0.005 85)` / `#FCFAF6`) paired with pure white flat/hairline cards (`#FFFFFF`, `border: #E2DDD5`), framed against a permanently dark obsidian left sidebar (`--sidebar`: `#18130D`).
- **Editorial Contrast Anchor (Marketing Cross-Bridge):** On public `/` and `/features`, the Studio Dashboard preview sits inside a contrasting warm-bone card (`#F4F1EA` with `#1A1714` ink and `#7A5B14` bronze-gold accents), explicitly linking the dark guest/brand experience to the warm-bone studio software inside.

**Visual Identity Strength:** Instantly recognizable dark obsidian + champagne gold + serif-heading contrast.
**Primary Audit Finding for Hand-Off:** While [`src/styles.css`](../../src/styles.css) defines a disciplined OKLCH token system, several older views (`login.tsx`, `onboarding.tsx`, `admin.settings.tsx`) and newer marketing blocks use hardcoded HEX/RGBA values (`#060608`, `#D4AF37`, `#F4F1EA`, `#7A5B14`, `#C8A35A`). The new parent-brand repository should **consolidate on one canonical token palette** derived cleanly from this system rather than inheriting those one-off hex drifts.

---

## 2. Existing Frontend Architecture *(Verified)*

| Layer | Technology & Version (`package.json`, `vite.config.ts`) | Source Path / Evidence |
|---|---|---|
| UI Library | React `19.2.0`, React DOM `19.2.0` | [`package.json`](../../package.json#L63-L65) |
| Meta-Framework / Routing | TanStack Start `1.170.0`, TanStack Router `1.170.46`, Nitro `3.0.260603-beta` | [`package.json`](../../package.json#L50-L52), [`vite.config.ts`](../../vite.config.ts) |
| Server State / Async Cache | TanStack React Query `5.101.1` | [`package.json`](../../package.json#L49), [`__root.tsx`](../../src/routes/__root.tsx#L144) |
| Bundler | Vite `8.4.1` via `@lovable.dev/vite-tanstack-config` `2.28.0` | [`vite.config.ts`](../../vite.config.ts#L7) |
| Styling Engine | Tailwind CSS `4.2.1` (`@tailwindcss/vite` `4.3.5`) + `tw-animate-css` `1.3.4` (CSS-first `@theme inline`; **no `tailwind.config.js/ts`**) | [`src/styles.css`](../../src/styles.css#L1-L66) |
| Component Primitives | shadcn/ui (`new-york` style, `slate` base, CSS variables enabled) built on Radix UI (`@radix-ui/react-*`) + `class-variance-authority` `0.7.1` + `clsx` `2.1.1` + `tailwind-merge` `3.5.0` | [`components.json`](../../components.json), [`src/components/ui/`](../../src/components/ui) |
| Icon Library | `lucide-react` `0.575.0` | [`package.json`](../../package.json#L61) |
| Notifications / Toasts | `sonner` `2.0.7` (`<Toaster position="top-center" richColors />`) | [`src/components/ui/sonner.tsx`](../../src/components/ui/sonner.tsx), [`__root.tsx`](../../src/routes/__root.tsx#L149) |
| Global Stylesheet | Loaded via `?url` link in root document `<head>` | [`src/routes/__root.tsx`](../../src/routes/__root.tsx#L14), [`src/styles.css`](../../src/styles.css) |
| Theme Provider / Dark-Light Switch | **None.** No React theme provider or user theme toggle exists. Light vs. dark surfaces are route/utility driven (`bg-background` `:root` bone for Admin/Platform vs. `.stage-surface` / `bg-stage` for Kiosk/Public). Note: `.dark` CSS block and `@custom-variant dark` exist in `styles.css` L5, L110–136, unused dynamically. | [`src/styles.css`](../../src/styles.css#L5-L136), [`DESIGN.md`](../../DESIGN.md#L10-L33) |

### Layout & Shared Component Directories
- **Core UI Primitives (13 files):** [`src/components/ui/`](../../src/components/ui) (`badge.tsx`, `button.tsx`, `dialog.tsx`, `input.tsx`, `label.tsx`, `select.tsx`, `sheet.tsx`, `slider.tsx`, `sonner.tsx`, `switch.tsx`, `table.tsx`, `tabs.tsx`, `textarea.tsx`). *Note: There is **no `card.tsx`** primitive; cards are styled inline with utility classes.*
- **Public Marketing Shell & SEO:** [`src/features/marketing/components/PublicLayout.tsx`](../../src/features/marketing/components/PublicLayout.tsx), [`src/features/marketing/seo.ts`](../../src/features/marketing/seo.ts)
- **Admin Layout Shell:** [`src/routes/admin.tsx`](../../src/routes/admin.tsx)
- **Platform Super-Admin Shell:** [`src/routes/platform.tsx`](../../src/routes/platform.tsx)
- **Domain Feature UI Modules:** `src/features/kiosk/components/`, `src/features/events/components/` (including `EventLifecycleStatusScreen.tsx`, `EventShareDialog.tsx`, `TemplateRail.tsx`, `DesignRail.tsx`), `src/features/events/editor/` (`editor-primitives.tsx`, tab forms), `src/features/hardware/components/` (`StatusPill.tsx`, `StatCard`), `src/features/designer/components/`, `src/features/sharing/components/` (`GuestMediaCarousel.tsx`, `GuestActionPanel.tsx`), `src/features/attendant/components/`.

---

## 3. Brand Colour Palette

> **Methodology Note:** All core theme colors in [`src/styles.css`](../../src/styles.css) are defined in perceptual **OKLCH**. The HEX, RGB, and HSL values below are mathematically converted sRGB equivalents of the verified OKLCH source tokens (rounded to nearest integer channel), followed by literal hardcoded HEX values verified elsewhere in the codebase.

### A. Verified CSS Semantic Tokens ([`src/styles.css`](../../src/styles.css#L68-L136))

#### Light / Studio Admin Surfaces (`:root`, L68–L108)
| Token (`--*` / Tailwind) | Source OKLCH | Converted HEX | RGB | HSL | Usage Role |
|---|---|---|---|---|---|
| `--background` (`bg-background`) | `oklch(0.985 0.005 85)` | `#FCFAF6` | `252, 250, 246` | `40° 50% 98%` | Admin / Platform root canvas ("Bone") |
| `--foreground` (`text-foreground`) | `oklch(0.19 0.014 70)` | `#18130D` | `24, 19, 13` | `33° 30% 7%` | Primary ink text on bone/white |
| `--card` / `--popover` (`bg-card`) | `oklch(1 0 0)` | `#FFFFFF` | `255, 255, 255` | `0° 0% 100%` | Admin stat cards, sections, popovers |
| `--primary` (`bg-primary` / `text-primary`) | `oklch(0.66 0.098 78)` | `#B38A48` | `179, 138, 72` | `37° 43% 49%` | Primary brand gold CTA, active highlights |
| `--primary-foreground` | `oklch(0.16 0.012 70)` | `#110C08` | `17, 12, 8` | `27° 36% 5%` | Dark ink text/icons on gold buttons |
| `--secondary` / `--muted` | `oklch(0.955 0.011 84)` | `#F4F0E8` | `244, 240, 232` | `40° 35% 93%` | Secondary buttons, muted wells, tab tracks |
| `--secondary-foreground` | `oklch(0.28 0.016 70)` | `#2E2820` | `46, 40, 32` | `34° 18% 15%` | Text on secondary surfaces |
| `--muted-foreground` | `oklch(0.52 0.017 72)` | `#6F685E` | `111, 104, 94` | `35° 8% 40%` | Descriptions, metadata captions, labels |
| `--accent` (`bg-accent`) | `oklch(0.93 0.032 84)` | `#F2E7D0` | `242, 231, 208` | `41° 57% 88%` | Subtle warm gold hover/selected state |
| `--accent-foreground` | `oklch(0.25 0.02 70)` | `#282017` | `40, 32, 23` | `32° 27% 12%` | Text on warm accent hover |
| `--border` / `--input` | `oklch(0.90 0.012 84)` | `#E2DDD5` | `226, 221, 213` | `37° 18% 86%` | 1px card hairlines, input borders |
| `--ring` | `oklch(0.66 0.098 78)` | `#B38A48` | `179, 138, 72` | `37° 43% 49%` | Focus ring highlight |
| `--destructive` | `oklch(0.575 0.20 25)` | `#D53136` | `213, 49, 54` | `358° 66% 51%` | Delete actions, hardware offline / errors |
| `--destructive-foreground` | `oklch(0.99 0.005 85)` | `#FDFCF8` | `253, 252, 248` | `48° 56% 98%` | Text on destructive buttons |
| `--success` | `oklch(0.63 0.13 155)` | `#38A065` | `56, 160, 101` | `146° 48% 42%` | Ready/connected/synced states (`StatusPill`) |
| `--warning` | `oklch(0.79 0.15 78)` | `#EFAD32` | `239, 173, 50` | `39° 86% 57%` | Busy/low paper/polling states (`StatusPill`) |

#### Dark / Stage / Marketing / Sidebar Surfaces (`:root` stage & sidebar L98–L107, `.dark` L110–L136)
| Token | Source OKLCH | Converted HEX | RGB | Usage Role |
|---|---|---|---|---|
| `--stage` (`:root` / `.dark`) | `0.16 0.014 70` / `0.13 0.012 70` | `#110C07` / `#0A0704` | `17,12,7` / `10,7,4` | Public Marketing shell, Kiosk, Share backdrop |
| `--stage-foreground` (`:root` / `.dark`) | `0.96 0.014 85` / `0.97 0.012 85` | `#F6F1E7` / `#F9F5EC` | `246,241,231` / `249,245,236` | Warm ivory text on dark stage |
| `--sidebar` | `oklch(0.19 0.014 70)` | `#18130D` | `24, 19, 13` | Studio Admin persistent left sidebar |
| `--sidebar-foreground` | `oklch(0.93 0.01 85)` | `#EBE7E0` | `235, 231, 224` | Sidebar nav labels |
| `--sidebar-primary` | `oklch(0.72 0.11 80)` | `#C99D4E` | `201, 157, 78` | Sidebar active highlight / studio monogram |
| `--sidebar-accent` / `--sidebar-border` | `0.25 0.018 70` / `0.28 0.016 70` | `#272018` / `#2E2820` | `39,32,24` / `46,40,32` | Sidebar active pill bg / 1px dividers |
| `.dark --primary` | `oklch(0.78 0.11 80)` | `#DCAF61` | `220, 175, 97` | Brighter champagne gold in `.dark` mode |
| `.dark --card` / `--secondary` | `0.21 0.015 70` / `0.26 0.016 70` | `#1D1711` / `#29231C` | `29,23,17` / `41,35,28` | Elevated dark card & muted surfaces |
| `.dark --muted-foreground` | `oklch(0.72 0.014 82)` | `#A9A49B` | `169, 164, 155` | Dark secondary text |
| `.dark --border` / `--input` | `oklch(1 0 0 / 12%)` / `/ 16%` | Translucent White | `rgba(255,255,255,0.12/0.16)` | Frosted hairline borders |
| `.dark --destructive` / `--success` / `--warning` | `0.64 0.19 25` / `0.70 0.14 155` / `0.82 0.15 80` | `#E9504D` / `#47B777` / `#F7B83D` | `233,80,77` / `71,183,119` / `247,184,61` | Dark telemetry tones |
| `--chart-1..5` (L93–L97) | `chart-1/2` match `--primary`/`--success`; `chart-3..5` | `#3A75AF`, `#F28058`, `#7A5283` | Blue, Coral, Plum | Analytics charts (`recharts`) |

> **Important Note on Public Marketing Pages (`PublicLayout.tsx`):** Because `<html>` does **not** carry the `.dark` class, `PublicLayout` uses `bg-stage text-stage-foreground` (`#110C07` bg, `#F6F1E7` text) while `text-primary` / `bg-primary` on public pages resolves to `:root`'s `#B38A48` (`oklch(0.66 0.098 78)`), paired with translucent white borders (`border-white/12`, `bg-white/[0.03]`, `text-white/75`, `text-white/65`) instead of `.dark` semantic tokens.

### B. Literally Hardcoded Colours Observed in Source *(Divergences vs. Semantic Tokens)*
- **Gold Variants:** `#D4AF37` (`login.tsx` L120, L216, `booth.tsx` L579, `index.tsx` L242); metallic gradient `from-[#d4af37] via-[#f3e5ab] to-[#aa8010]` (`login.tsx` L216); `#C8A35A` (`admin.settings.tsx` L60 preset "Luxury Gold"); `#7A5B14` (high-contrast bronze eyebrow & check icon on light bone showcase cards in `index.tsx` L509 and `features.tsx` L141/155).
- **Dark Surface Hardcodes:** `#060608` (`login.tsx` L120, `onboarding.tsx` L45, `invite.$token.tsx` L91), `#0D0D11` (`login.tsx` L152 inner card), `#121217` (`admin.templates.tsx` L34), `#F4EFE6` (`login.tsx` L120 ink), `#1A1714` & `#F4F1EA` (`index.tsx` L506+, `features.tsx` L138+ warm-bone editorial contrast block).
- **Info / Status Accents:** There is **no dedicated `--info` CSS token** in `src/styles.css`. Informational banners and telemetry badges use Tailwind semantic utilities (`bg-emerald-500/10`, `text-emerald-300/400`; `bg-amber-500/[0.05..0.10]`, `text-amber-200/300`; `text-rose-500` in `LiveCameraCard.tsx`), alongside `StatusPill` (`ok` emerald, `warn` amber, `bad` crimson, `idle` muted).
- **Brand vs. Library Defaults:** The warm gold (`78°–82°` OKLCH hue) and warm sepia-obsidian neutral axis (`70°–85°` OKLCH hue) replace shadcn/ui's default cool `slate` gray completely—this warm obsidian/champagne hue coherence is the core visual signature.

---

## 4. Typography System *(Verified)*

### Font Families & Loading ([`src/routes/__root.tsx`](../../src/routes/__root.tsx#L92-L97), [`src/styles.css`](../../src/styles.css#L60-L62))
- **Source:** Google Fonts CDN (`preconnect` + `<link rel="stylesheet">`). No local `.woff2` font files are bundled in `public/` or `src/`.
- **Three Curated Families:**
  1. **Display (`--font-display` / `font-display`):** `"Instrument Serif", Georgia, serif` — weight `400` (regular & italic loaded). Applied automatically to `h1`, `h2`, and `.font-display` in `@layer base` (`styles.css` L150–155) with `letter-spacing: -0.01em`.
  2. **Sans / UI (`--font-sans` / `font-sans`):** `"Outfit", ui-sans-serif, system-ui, sans-serif` — weights `300, 400, 500, 600, 700`. Body default with `-webkit-font-smoothing: antialiased`.
  3. **Monospace / Telemetry (`--font-mono` / `font-mono`):** `"JetBrains Mono", ui-monospace, monospace` — weights `400, 500`. Used for eyebrows, uppercase section markers, step numbers (`01`–`04`), event codes, studio slugs, specs, and status badges.

### Verified Typographic Hierarchy
| Role | Exact Classes Observed | Sizing & Tracking Notes | Source |
|---|---|---|---|
| Public Hero H1 | `font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.06]` | `36px -> 48px -> 60px`; tight editorial leading; regular serif weight (`400`) | [`index.tsx`](../../src/routes/index.tsx#L383), [`features.tsx`](../../src/routes/features.tsx#L83), [`pricing.tsx`](../../src/routes/pricing.tsx#L71) |
| Public Auth / Subpage H1 | `font-display text-3xl sm:text-4xl` (`login.tsx`) or `text-4xl sm:text-5xl` (`contact.tsx`, `signup.tsx`, `privacy.tsx`, `terms.tsx`) | Note: `onboarding.tsx` L82 uses `font-display text-2xl font-bold` (synthetic bold on a 400-weight font) | [`signup.tsx`](../../src/routes/signup.tsx#L253), [`onboarding.tsx`](../../src/routes/onboarding.tsx#L82) |
| Public Section H2 | `font-display text-3xl sm:text-4xl` (`28px–36px`) | Clean serif contrast over sans UI | [`index.tsx`](../../src/routes/index.tsx#L443) |
| Admin Page H1 | `font-display text-3xl` | `30px` Instrument Serif on bone canvas | [`admin.index.tsx`](../../src/routes/admin.index.tsx#L152) |
| Eyebrows / Category Tags | `text-[11px] uppercase tracking-[0.22em] font-mono text-primary font-semibold` (or `0.2em` / `0.18em`) | `11px` monospace all-caps gold label above headings | [`index.tsx`](../../src/routes/index.tsx#L379), [`PublicLayout.tsx`](../../src/features/marketing/components/PublicLayout.tsx#L352) |
| Body Copy (Public) | `text-base sm:text-lg leading-relaxed` (lead) / `text-sm sm:text-base` / `text-xs sm:text-sm` | Generous line height (`1.625`) on dark stage | [`index.tsx`](../../src/routes/index.tsx#L387), [`features.tsx`](../../src/routes/features.tsx#L86) |
| Form Labels (Dark Public) | `text-xs uppercase tracking-wider font-mono text-white/80` (or `white/75`, `white/60`) | Uppercase mono micro-labels vs. Admin standard `text-sm font-medium` `Label` primitive | [`contact.tsx`](../../src/routes/contact.tsx#L277), [`label.tsx`](../../src/components/ui/label.tsx#L10) |
| Guest Mobile Share Headline | `font-display text-4xl` (`s.$shareId.tsx`) | Warm celebratory serif display | [`s.$shareId.tsx`](../../src/routes/s.$shareId.tsx#L274) |

**Typographic Recommendations for Parent-Brand Website:** Adopt the exact 3-font trio (`Instrument Serif` + `Outfit` + `JetBrains Mono`) and self-host or preload WOFF2 subsets to eliminate FOUT/Google CDN dependency. **Fix one flaw verified in SaaS:** never apply `font-bold` (`700`) or `font-semibold` (`600`) onto `Instrument Serif` (since only weight `400` regular/italic is loaded, bolding triggers faux browser synthesis, as seen in `onboarding.tsx` L82 and `login.tsx` L134—wait: `font-normal` preserves crisp serifs!).

---

## 5. Component Design System Audit *(Verified)*

### Core Reusable Primitives (`src/components/ui/`)
| Component | Source File | Variants & Sizes | Colour, Radius, Padding & States | Reusable for New Site? |
|---|---|---|---|---|
| `Button` | [`button.tsx`](../../src/components/ui/button.tsx) | Variants: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`. Sizes: `default` (`h-9 px-4 py-2`), `sm` (`h-8 px-3 text-xs`), `lg` (`h-10 px-8`), `icon` (`h-9 w-9`). Marketing CTAs override to `h-12 px-6 rounded-xl`. | `bg-primary text-primary-foreground` + `rounded-md` default (`rounded-xl` on marketing/login). Hover: `hover:bg-primary/90` (or `hover:brightness-110` on marketing), active: `active:scale-[0.98]`, focus: `focus-visible:ring-1 focus-visible:ring-ring`. Disabled `opacity-50`. | **Yes — core style.** Standardize `h-12 rounded-xl` primary gold + `variant="outline"` dark glass buttons cleanly in the new design system. |
| `Input` & `Textarea` | [`input.tsx`](../../src/components/ui/input.tsx), [`textarea.tsx`](../../src/components/ui/textarea.tsx) | Default `h-9` (Input) / `min-h-[60px]` (Textarea). Marketing/Auth overrides to `h-11`/`h-12 rounded-xl bg-white/5 border-white/15` (`min-h-[120px]` on Contact). | `border-input bg-transparent`, `rounded-md` (`rounded-xl` on dark pages), `px-3 py-1` (`pl-10` with leading Lucide icon on marketing/auth), `text-base md:text-sm` (prevents iOS Safari auto-zoom!), `focus-visible:ring-1 focus-visible:ring-ring`. | **Yes.** Keep `text-base md:text-sm` anti-zoom pattern + `h-11 rounded-xl bg-white/5 border-white/15` dark-surface variant. |
| `Select` | [`select.tsx`](../../src/components/ui/select.tsx) | Trigger `h-9` (`h-11 rounded-xl` on dark pages), `SelectContent` (`bg-popover`/`bg-stage` override on dark forms), animated Radix popper. | Trigger `border-input px-3 py-2 text-sm shadow-sm`, active item `focus:bg-accent`. | **Yes.** Remember explicit `bg-stage border-white/15 text-white` class when placed inside dark marketing forms (since `:root` `--popover` is `#FFFFFF`!). |
| `Label` | [`label.tsx`](../../src/components/ui/label.tsx) | Single variant | `text-sm font-medium leading-none` (Admin); overridden to `text-xs uppercase tracking-wider font-mono text-white/80` on public forms. | **Yes.** Formalize both variants (`admin` vs. `editorial-mono`). |
| `Badge` | [`badge.tsx`](../../src/components/ui/badge.tsx) | `default`, `secondary`, `destructive`, `outline` | `rounded-md border px-2.5 py-0.5 text-xs font-semibold`. Note: marketing uses pill badges (`rounded-full`) or `StatusPill` (`rounded-full`) instead. | **Yes (with `rounded-full` pill variant).** |
| `StatusPill` | [`StatusPill.tsx`](../../src/features/hardware/components/StatusPill.tsx) | `ok`, `warn`, `bad`, `idle` | `inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium` + colored `size-1.5` dot (`bg-success`, `bg-warning`, `bg-destructive`). | **Yes — inspire status / availability pills** (e.g., `"Available"`, `"In Stock"`, `"Hold"` for Event Services / Hardware!). |
| `StatCard` | [`StatusPill.tsx`](../../src/features/hardware/components/StatusPill.tsx#L73-L118) | `ok`, `warn`, `bad`, `idle` (neutral default card) | `rounded-xl border bg-card p-4 shadow-card`; uppercase mono/xs `muted-foreground` label, `text-2xl font-semibold`, optional hint line. | **Inspire spec / KPI summary blocks** (Hardware specs grid). |
| `Dialog` & `Sheet` | [`dialog.tsx`](../../src/components/ui/dialog.tsx), [`sheet.tsx`](../../src/components/ui/sheet.tsx) | Dialog centered `max-w-lg sm:rounded-lg` (`p-6`, overlay `bg-black/80`); Sheet drawer (`left`/`right`, `w-3/4 sm:max-w-sm`, `w-[280px] sm:w-[320px]` on public mobile nav). | `border bg-background shadow-lg` (`bg-stage` / `bg-sidebar` overridden on dark drawers). | **Yes — replicate mobile drawer + quote confirmation modal patterns.** |
| `Tabs` | [`tabs.tsx`](../../src/components/ui/tabs.tsx) | Pill segmented track (`h-9 rounded-lg bg-muted p-1`) | Active trigger `bg-background text-foreground shadow`. Also customized in dark mode (`s.$shareId.tsx`, `EventShareDialog.tsx`). | **Yes — useful for Hardware configuration tabs / Software previews.** |
| `Table` | [`table.tsx`](../../src/components/ui/table.tsx) | Horizontal overflow wrapper `overflow-auto`, row hover `hover:bg-muted/50`, head `h-10 px-2 text-muted-foreground`. | Minimal hairline bottom borders (`[&_tr]:border-b`). | **Yes — good for technical hardware comparison tables.** |
| `Switch` & `Slider` | [`switch.tsx`](../../src/components/ui/switch.tsx), [`slider.tsx`](../../src/components/ui/slider.tsx) | Switch `h-5 w-9 rounded-full` (`data-[state=checked]:bg-primary`); Slider `h-1.5 rounded-full bg-primary/20`. | Tactile `bg-primary` checked track. (`ToggleRow` wraps `Switch` in `rounded-lg border p-3 text-sm`). | Useful for interactive pricing/event calculators if added later. |
| `Toaster` (Sonner) | [`sonner.tsx`](../../src/components/ui/sonner.tsx) | `top-center`, `richColors` | Toast container `bg-background text-foreground border-border shadow-lg`. | **Yes.** |
| Marketing Navigation & Footer (`PublicLayout`, `PublicConversionBand`) | [`PublicLayout.tsx`](../../src/features/marketing/components/PublicLayout.tsx) | Sticky floating rounded nav (`rounded-2xl bg-stage/90 backdrop-blur-xl border border-white/12 px-4 sm:px-5 py-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.45)]`), 4-col footer (`bg-black/30`), dual-CTA conversion banner. | **Directly inspire parent-brand navbar, footer & CTA bands** (do not import package; recreate cleanly in new repo). |
| Loading, Empty & Error States | Root [`__root.tsx`](../../src/routes/__root.tsx), [`admin.index.tsx`](../../src/routes/admin.index.tsx), [`EventLifecycleStatusScreen.tsx`](../../src/features/events/components/EventLifecycleStatusScreen.tsx), [`contact.tsx`](../../src/routes/contact.tsx) | **Loading:** centered `Loader2 animate-spin text-primary` (or inline `"Sending Enquiry..."` disabled button text). **Empty:** bordered card (`rounded-xl border bg-card p-10 text-center`) with Display H2 + CTA. **Error / Form Alerts:** `bg-destructive/10 border-destructive/30..35 text-destructive rounded-xl p-3..3.5`. **Receipt Success:** centered emerald icon badge (`size-16 rounded-full bg-emerald-500/10 border-emerald-500/25`) + monospaced Reference ID copy box. | **Yes — especially the Reference ID confirmation receipt & inline destructive alert box.** |

*(Note: `card.tsx` and `alert-dialog.tsx` are absent from `src/components/ui/`, even though `@radix-ui/react-alert-dialog` is installed in `package.json`; modals use `Dialog` and cards use utility classes.)*

---

## 6. Layout and Spacing System *(Verified)*

### Container Widths & Page Shells
| Surface | Max Width / Layout Structure | Page Padding | Source |
|---|---|---|---|
| Public Navbar | `max-w-6xl` (`1152px`), floating `fixed top-3 sm:top-4 inset-x-0 px-4` | Nav inner `px-4 sm:px-5 py-2.5` | [`PublicLayout.tsx`](../../src/features/marketing/components/PublicLayout.tsx#L45-L49) |
| Public Marketing Sections (`/`, `/features`, footer) | `max-w-6xl` (`1152px`) | `px-4 sm:px-6`, top offset `pt-24 md:pt-28` (clears sticky header), section vertical `py-12` to `py-16` | [`index.tsx`](../../src/routes/index.tsx#L376-L568), [`features.tsx`](../../src/routes/features.tsx#L78-L280) |
| Public Focus Pages (`/pricing`, `/contact`, `/signup`) | `max-w-5xl` (`1024px`) | `px-4 sm:px-6`, `pt-24 pb-16..20 md:pt-28` | [`pricing.tsx`](../../src/routes/pricing.tsx#L66), [`contact.tsx`](../../src/routes/contact.tsx#L140) |
| Legal Text Pages (`/privacy`, `/terms`) | `max-w-4xl` (`896px`) | `px-4 sm:px-6`, `space-y-8` | [`privacy.tsx`](../../src/routes/privacy.tsx#L20) |
| Guest Mobile Share (`/s/$shareId`) & Auth Card | `max-w-md` (`448px`) | `px-4 py-8` / `p-8 sm:p-10` | [`s.$shareId.tsx`](../../src/routes/s.$shareId.tsx#L268), [`login.tsx`](../../src/routes/login.tsx#L148) |
| Studio Admin Shell (`/admin/*`) | Full-bleed flex: Desktop collapsible sidebar (`w-64` = `256px` expanded, `w-16` = `64px` collapsed) + fluid `flex-1` main | Sticky header `py-2.5 sm:py-3 px-4 sm:px-6`, `<main>` `p-4 sm:p-6`, internal sections `space-y-6`, card padding `p-5` (`p-4` stats) | [`admin.tsx`](../../src/routes/admin.tsx#L248-L612), [`admin.index.tsx`](../../src/routes/admin.index.tsx#L147) |
| Platform Super Admin Shell (`/platform/*`) | Sidebar `w-full md:w-64` (`h-16` header) + fluid main | `p-6` | [`platform.tsx`](../../src/routes/platform.tsx#L140-L143) |

### Grid & Spacing Patterns
- **12-Column Asymmetric Marketing Grids:** Hero split (`lg:col-span-6` / `lg:col-span-6`), feature showcases (`lg:col-span-5` / `lg:col-span-7` and `lg:col-span-8` / `lg:col-span-4`), Pricing/Contact/Signup splits (`lg:col-span-5` context / `lg:col-span-7` form or card). Gaps: `gap-8` to `gap-12` (`32px–48px`).
- **Editorial Timeline & Feature Dividers:** Avoids stacked boxes by using top/bottom hairline rules (`border-t border-white/10`, `border-t border-white/15 pt-5`, `divide-y divide-white/10`).
- **Form Spacing:** Form stack `space-y-5`, 2-col input row `grid-cols-1 sm:grid-cols-2 gap-4`, field label-to-input `space-y-1.5` (`6px`).
- **Kiosk Touch Ergonomics ([`DESIGN.md`](../../DESIGN.md#L58-L67)):** Minimum `48px × 48px` kiosk targets (`44px` minimum mobile marketing tap targets via `min-h-[44px]`), `p-6` to `p-10`, `gap-6`.

---

## 7. Border-Radius and Shadow System *(Verified)*

### Corner Radii (`--radius: 0.9rem` = `14.4px` in [`src/styles.css`](../../src/styles.css#L14-L20,L69))
| Token / Tailwind Utility | Computed Value (`1rem = 16px`) | Where Applied |
|---|---|---|
| `rounded-sm` (`--radius-sm`) | `calc(0.9rem - 4px)` = `10.4px` *(UI primitives override explicit `rounded-sm`/`rounded-md`)* | Small inline tags (`rounded` `4px`, `rounded-md` `6px` in shadcn `Button`/`Input`/`Badge`) |
| `rounded-lg` (`--radius-lg`) | `0.9rem` (`14.4px`) | Toggle rows, Dialogs (`sm:rounded-lg`), Sidebar links |
| `rounded-xl` (`--radius-xl`) | `calc(0.9rem + 4px)` = `18.4px` | Marketing/Auth Buttons & Inputs, Admin Cards (`rounded-xl border bg-card p-5`) |
| `rounded-2xl` (`--radius-2xl`) | `calc(0.9rem + 8px)` = `22.4px` | Public Floating Navbar, Marketing Showcase Cards, Confirmation Cards, Kiosk Viewfinder frame |
| `rounded-3xl` (`--radius-3xl`) | `calc(0.9rem + 12px)` = `26.4px` | Kiosk `LiveCameraCard` outer panel, `/s/$shareId` link-not-found panel |
| `rounded-[2.2rem]` / `rounded-full` | `35.2px` / `9999px` | `/login` double-bezel shell (`login.tsx` L150); status pills, avatar rings, countdown icons |

*(Inconsistency note: `Button`, `Input`, `Badge`, and `Select` primitives use Tailwind's default overridden `rounded-md` (`calc(var(--radius) - 2px)` = `12.4px`! Wait: in Tailwind v4 `@theme inline` overrides `--radius-md` to `calc(var(--radius) - 2px)` = `12.4px`, `--radius-lg` = `14.4px`, `--radius-xl` = `18.4px`, which makes even `rounded-md` look noticeably softer than standard shadcn 6px! Public pages then layer `rounded-xl` on buttons/inputs for extra softness.)*

### Shadow & Glassmorphism System ([`src/styles.css`](../../src/styles.css#L63-L65,L166-L193))
Depth relies primarily on **1px translucent hairline borders** (`border-white/10` to `15`, `border` `#E2DDD5`) plus selective ambient shadows rather than heavy Material drop shadows:
- `--shadow-card`: `0 1px 2px oklch(0 0 0 / 0.06), 0 12px 32px -18px oklch(0 0 0 / 0.25)` (Admin card lift)
- `--shadow-stage`: `0 40px 120px -40px oklch(0 0 0 / 0.75)`
- `--shadow-glow`: `0 0 0 1px oklch(0.82 0.09 82 / 0.35), 0 24px 70px -30px oklch(0.82 0.09 82 / 0.4)`
- `.glass-panel`: `background: oklch(1 0 0 / 0.06); border: 1px solid oklch(1 0 0 / 0.12); backdrop-filter: blur(14px);`
- `.glass-panel-gold`: `border: 1px solid oklch(0.78 0.11 80 / 0.28); box-shadow: 0 0 28px -6px oklch(0.78 0.11 80 / 0.18), inset 0 1px 0 0 oklch(1 0 0 / 0.12);`
- `.glow-gold-sm` / `.glow-gold` / `.glow-gold-lg`: Champagne gold hairline ring + soft gold bloom.
- Marketing Floating Nav: `shadow-[0_8px_28px_rgba(0,0,0,0.45)]`; Hero Screenshot frame: `shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]`.

---

## 8. Navigation, Interaction & UX Patterns *(Verified)*

- **Top-Level Navigation Architecture:**
  - *Public Marketing (`PublicLayout`):* Floating translucent top pill bar (`Camera` icon + 2-line `Moment Maker Pro / Photo Booth SaaS` lockup left, 3 center links `Features / Pricing / Contact`, right auth state + `Apply for Studio` CTA, mobile right-slide `Sheet` drawer).
  - *Studio Admin (`admin.tsx`):* Dark fixed collapsible sidebar (`Ctrl/Cmd+B` shortcut) + sticky blurred top bar (`bg-background/90 backdrop-blur`) with event title, copyable entry code pill, live `StatusPill` telemetry badges (`Camera`, `Printer`, `Cloud Realtime`), `Sync` button, and primary `Booth Mode` launcher.
  - *Platform Control Plane (`platform.tsx`):* Top-to-sidebar `w-64` nav switching between Overview, Requests, Enquiries, Tenants, Global Studio, Analytics, Support Grants.
- **Micro-Interactions & Motion:**
  - Button hover brightening (`hover:brightness-110`) + tactile press (`active:scale-[0.98]`, `motion-reduce:transform-none`).
  - Subtle arrow translation (`group-hover:translate-x-0.5 transition-transform`).
  - Copy-to-clipboard buttons toggle inline `Copy` -> `Check` (`text-emerald-400`) + `"Copied"` for 2.5 seconds (`contact.tsx`, `signup.tsx`, `admin.tsx`).
  - Kiosk animations in `styles.css`: `animate-count-pop` (1s), `animate-flash` (550ms), `animate-shimmer` (1.6s linear).
- **Overall UX Pattern Summary:** Minimalist, border-framed editorial aesthetic in public/guest views; structured, hairline-bordered operational density in Studio Admin. Iconography uses `lucide-react` exclusively (`14px–16px` inline, `32px` empty/status hero badges).

---

## 9. Responsive Design Patterns *(Verified)*

- **Standard Tailwind Breakpoints Observed:** `sm:` (`640px`), `md:` (`768px`), `lg:` (`1024px`), `xl:` (`1280px`)—with one non-standard `xs:inline` class in `admin.tsx` L577 (note: `xs` is not defined in `@theme`, so that text span behaves as hidden unless Tailwind/default ignores it).
- **Mobile Navigation:**
  - *Marketing:* Center nav links hide below `md` (`hidden md:flex`), replaced by a `44px × 44px` (`size-11`) hamburger opening a `280px`/`320px` right-side Radix `Sheet` listing all 8 public routes. Mobile CTA condenses `"Apply for Studio"` -> `"Apply"`.
  - *Admin:* Sidebar (`hidden md:flex`) converts to a left-side `Sheet` (`w-72`) below `md`; header telemetry `StatusPill` badges hide inside desktop `md:flex` and move to a **horizontally scrollable mobile strip** (`flex md:hidden overflow-x-auto no-scrollbar`) directly below the mobile header row (`admin.tsx` L599–609).
- **Responsive Forms & Grids:** Single-column mobile stacks cleanly into 2-column inputs at `sm:` and 5/7 or 6/6 splits at `lg:`. Footer stacks `1 -> 2 -> 4` columns (`sm:grid-cols-2 lg:grid-cols-4`). Touch targets use explicit `min-h-[44px] sm:min-h-0` on text/footer links and `overflow-x-hidden` on `PublicLayout` shell.
- **Tables:** Wrapped in `<div className="relative w-full overflow-auto">` (`table.tsx` L7) so wide tables scroll horizontally rather than breaking mobile viewports.

---

## 10. Existing Visual Assets & Brand Consistency Catalogue *(Verified)*

| Asset Path | Format & Size | Dimensions | Observed Content & Quality | Suitable for New Parent-Brand Website? |
|---|---|---|---|---|
| [`public/favicon.ico`](../../public/favicon.ico) | ICO (`20,373 B`) | Multi-res `.ico` | Browser tab icon | **Verify visually / replace with vector SVG + crisp parent favicon** once final parent logo is chosen. |
| [`public/images/kiosk-review-qr.png`](../../public/images/kiosk-review-qr.png) | PNG (`384,791 B`) | `1280×900` (in JSX attrs) | Kiosk review UI showing `Your photos are ready 🎉`, wireframe head-silhouette placeholders, `Queued · Local only`, `https://share.momentmakerpro.com/s/gala-8421` | **Not suitable as-is.** Replace silhouettes with real sample guest photos and synced QR state for the Software division. |
| [`public/images/kiosk-setup.png`](../../public/images/kiosk-setup.png) | PNG (`414,105 B`) | `1280×900` | Kiosk pre-capture layout & look selector (`Luxury Noir`, `Champagne Gold`, `Blush Floral`, `Minimal Bone`) with dark wireframe preview | **Partially suitable.** Great layout clarity, should be re-captured with a real sample camera subject rather than a wireframe silhouette. |
| [`public/images/studio-dashboard.png`](../../public/images/studio-dashboard.png) | PNG (`136,464 B`) | `1280×900` | Light bone Studio Console (`Elysium Demo Studios`, `Demo Wedding`) showing red `No camera`, `CAMERA: Offline`, and `0` across all metrics | **Not suitable as-is.** Re-capture with active populated sessions/prints/shares (>0) and connected telemetry before using on the parent site. |
| [`public/images/mobile-share.png`](../../public/images/mobile-share.png) | PNG (`242,148 B`) | `410×1180` | Mobile download view branded **`APERTURE STUDIO`** / **`Captured with Aperture Booth`** / `aperturestudio.example` with wireframe placeholders | **No.** Conflicts with Moment Maker Pro branding and uses wireframe strips; regenerate cleanly. |
| Inline Brand Mark (`PublicLayout.tsx`, `login.tsx`, `onboarding.tsx`) | Lucide JSX SVG (`<Camera />`) inside rounded gold-tinted square | `32×32` (`w-8 h-8 rounded-lg bg-primary/15 border-primary/35`) or `40×40` | Generic camera icon in rounded box—**there is no custom vector SVG logo file anywhere in the repo.** | **Upgrade.** Retain the camera mark motif if desired, or design a dedicated bespoke SVG wordmark/emblem for the parent company. |
| Typography Assets | External Google Fonts CDN | — | `Outfit`, `Instrument Serif`, `JetBrains Mono` (`__root.tsx` L96) | **Yes.** Replicate type stack; bundle or CDN-load cleanly in new repo. |

*Note on Custom Booth Artwork / Customer Photos:* Tenant backgrounds, overlays, and customer captures stored in `booth-assets` / `booth-shares` were **excluded** per scope rules. There are zero standalone SVG illustrations, photography files, or local font files in the repository.

---

## 11. Design Consistency Assessment *(Verified)*

### Consistent Patterns (Keep)
1. Warm sepia-obsidian (`70°–85°` hue) dark stages and warm-bone (`#FCFAF6` / `#F4F1EA`) admin/light editorial surfaces.
2. Champagne gold (`78°–80°` hue) reserved exclusively for primary CTAs, active markers, and category eyebrows.
3. Clean three-font pairing (`Instrument Serif` display + `Outfit` UI + `JetBrains Mono` labels/specs).
4. Hairline `1px` borders (`border-white/12` dark, `#E2DDD5` light) + restrained `backdrop-blur` rather than noisy gradients or heavy shadows.

### Accidental Inconsistencies (Do Not Copy Into New Site)
1. **Brand Naming Split:** UI titles and fallback footers mix `Moment Maker Pro` (`PublicLayout.tsx`, `login.tsx`, `signup.tsx`) with `Aperture Booth` (`admin.tsx` L46, `admin.settings.tsx` L52, `s.$shareId.tsx` L257, `DESIGN.md` L3) and `Aperture Studio` (`mobile-share.png`).
2. **Dark Hex Drift:** `src/styles.css` defines `--stage` (`#110C07`), `--sidebar` (`#18130D`), and `.dark --stage` (`#0A0704`), while `login.tsx`/`onboarding.tsx`/`invite.$token.tsx` hardcode `#060608` and `#0D0D11`, and `PublicLayout` uses `bg-stage` (`#110C07`).
3. **Gold Value Drift:** Primary CTA gold varies across `#B38A48` (`:root --primary`), `#DCAF61` (`.dark --primary`), `#D4AF37` (`login.tsx` gradient + `booth.tsx`), `#C8A35A` (`admin.settings.tsx`), and `#7A5B14` (light-card bronze).
4. **Input / Button Radius Split:** Base primitives (`Button`, `Input`, `Select`) use `rounded-md h-9` (Admin) while Public/Auth override nearly every control to `rounded-xl h-11/h-12`.
5. **Double-Bezel Wrapper Only on Auth:** `/login` uses an elaborate double-bezel `rounded-[2.2rem]` wrapper and metallic 3-stop gold gradient button (`login.tsx` L150, L216), which conflicts with the flatter solid-gold `PublicLayout` / `signup.tsx` aesthetic (`DESIGN.md` also warns against excessive nested wrappers).
6. **Synthetic Font Weight Bug:** `onboarding.tsx` L82 puts `font-bold` on `font-display` (`Instrument Serif`, only 400 loaded).

---

## 12. Adapting the SaaS Design Language to the Three-Division Parent Website

The parent-brand website (React + TypeScript + Tailwind CSS + FastAPI) should feel like **one unified luxury event-technology company** with three tailored division experiences:

### Shared Core Across All Divisions *(Non-Negotiable Identity)*
- Dark obsidian primary stage (`#0E0B08` / `#110C07`) alternating intentionally with warm-bone editorial contrast sections (`#F4F1EA` / `#FCFAF6`) for visual relief and bright-UI/print clarity.
- Same champagne gold primary actions (`#C89D54` / `#DCAF61`) with `#110C08` dark ink text, and bronze `#7A5B14` accents when placed on warm-bone light surfaces.
- Same font hierarchy: `Instrument Serif` (regular `400` & italic) for H1/H2 headlines, `Outfit` for body/controls, `JetBrains Mono` for specs, codes, availability tags, and eyebrows.
- Same `1px` hairline-bordered cards (`rounded-2xl`), pill status badges (`StatusPill`), and soft `rounded-xl` inputs/buttons (`h-11` / `h-12`).

### Division-Specific Adaptations

#### A. Photo Booth Hardware *(Premium Physical Product Showcase)*
- **Visual Direction:** Use studio product photography on deep obsidian backdrops with subtle warm champagne rim-light radial gradients (reusing the SaaS top-vignette mood, **not** flat gray e-commerce cards).
- **Key Components Inspired by SaaS:**
  - *Hero:* Large angled booth hardware photography alongside concise `Instrument Serif` headline + primary `"Request Hardware Quote"` gold CTA.
  - *Spec Tables & Stat Grids:* Adapt SaaS `StatCard` + `Table` hairlines into clean `JetBrains Mono` specification matrices (screen size, camera bay, printer compatibility, dimensions, power, enclosure finish).
  - *Configuration Explorer:* Adapt SaaS `Tabs` + option radio cards (`EventSharingTab.tsx` radio-card grid!) for selecting booth model / screen / printer / finish tiers before opening a quote enquiry form.

#### B. Photo Booth Software *(Existing SaaS Division)*
- **Visual Direction:** Directly echoes the SaaS application's interface, showcasing real populated screenshots on matching obsidian & warm-bone contrast panels.
- **Key Components Inspired by SaaS:**
  - Clean asymmetric feature showcases pairing **Studio Console** (framed in warm-bone `#F4F1EA` card) with **Touchscreen Kiosk & Mobile QR Delivery** (dark `bg-stage` glass cards).
  - Dual clear CTAs tailored to buyer stage (`Book Software Demo` / `Request Pricing` vs. `Apply for a Studio Account` linking cleanly to the SaaS portal).
  - Transparent capability & compatibility rows (`JetBrains Mono` tags + hairline checklists).

#### C. Event Services *(Experiential Photography & Bookings)*
- **Visual Direction:** Shift from dark hardware/software UI boxes to **large, edge-to-edge event photography**, guest reactions, custom strip outputs, and lifestyle ambiance—anchored cleanly by the shared `Instrument Serif` + champagne-gold + obsidian/bone palette so it reads as luxury hospitality rather than sterile B2B software.
- **Key Components Inspired by SaaS:**
  - *Visual Masonry / Strip Galleries:* Showcase real wedding, gala, and corporate activations inside `rounded-2xl border-white/12` frames (`GuestMediaCarousel` / `/gallery` aesthetic).
  - *Availability Calendar & Booking Enquiry Flow:* Style the public monthly availability calendar (`Available`, `Limited`, `Booked` pills adapted from `StatusPill` tones—success emerald / amber / muted crimson—without exposing private client names!) alongside the Event Services quote form matching SaaS `h-11 rounded-xl bg-white/5 border-white/15` inputs and Reference ID confirmation cards.
  - *Event Packages:* Use hairline-divided editorial package columns or warm-bone contrast sections rather than heavy nested cards.

---

## 13. Recommended Shared Brand Design System for the New Website

Hand this specification directly to the new parent-brand React + Tailwind + FastAPI frontend repository. Because CSS variables will live cleanly in one Tailwind CSS v4 `@theme` stylesheet, consolidate the SaaS tokens and eliminate the SaaS hex drifts noted in Section 11:

- **Primary Colours:**
  - **Champagne Gold (CTA / Active on Dark):** `#D6A957` (`oklch(0.76 0.105 80)`) with hover `brightness-110` and dark ink foreground `#110C08`.
  - **Warm Gold (Accent / Active on Light Bone):** `#B38A48` (`oklch(0.66 0.098 78)`).
  - **High-Contrast Bronze (Text/Icons on Light Bone `#F4F1EA`):** `#7A5B14` (passes WCAG AA contrast on warm paper).
- **Secondary Colours:**
  - **Warm Bone Secondary Fill (Light):** `#F4F0E8` (`text: #2E2820`)
  - **Dark Espresso Pill Fill (Dark):** `#29231C` (`text: #F6F1E7`)
  - **Semantic Feedback:** Success Emerald (`#38A065` light / `#47B777` dark), Warning Amber (`#EFAD32` / `#F7B83D`), Destructive Crimson (`#D53136` / `#E9504D`).
- **Accent Colours:**
  - Champagne Glow / Highlight Tint: `rgba(214, 169, 87, 0.12)` background, `rgba(214, 169, 87, 0.30)` border; Subtle Gold Radial Stage Glow: `radial-gradient(ellipse at top, rgba(179, 138, 72, 0.12), transparent 62%)`.
- **Backgrounds & Surfaces:**
  - **Primary Dark Canvas (`bg-stage`):** `#110C07` (with deeper gradient/stage `#0A0704` for hero/media frames).
  - **Dark Elevated Card:** `#1D1711` or translucent frosted surface `rgba(255, 255, 255, 0.03)` (`border: 1px solid rgba(255, 255, 255, 0.12)`).
  - **Light Editorial Contrast Canvas (`bg-bone`):** `#F4F1EA` (sections showcasing software dashboards, event packages, or long-form reading) and `#FCFAF6` / `#FFFFFF` cards (`text: #18130D`, `muted: #6F685E`, `border: #E2DDD5`).
- **Typography:**
  - **Display (`font-display`):** `"Instrument Serif", Georgia, serif` — weight **`400` regular & italic only** (never apply `font-bold`); `letter-spacing: -0.01em`; H1 `36px -> 60px` (`leading-[1.06]`), H2 `28px -> 36px`.
  - **UI / Body (`font-sans`):** `"Outfit", ui-sans-serif, system-ui, sans-serif` — weights `400`, `500`, `600`; body `14px–18px`, `leading-relaxed` (`1.625`), antialiased.
  - **Specs / Labels (`font-mono`):** `"JetBrains Mono", ui-monospace, monospace` — weights `400`, `500`, `tabular-nums`; eyebrows `11px uppercase tracking-[0.2em]`.
- **Button Styles:**
  - **Primary CTA:** `h-12 px-6 rounded-xl bg-[#D6A957] text-[#110C08] font-semibold text-sm hover:brightness-110 active:scale-[0.98] transition-all` (no multi-stop metallic CSS gradients).
  - **Secondary (Dark Surface):** `h-12 px-6 rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/10`.
  - **Secondary (Light Surface):** `h-11 px-5 rounded-xl border border-[#E2DDD5] bg-white text-[#18130D] hover:bg-[#F4F0E8]`.
  - **Minimum Mobile Touch Height:** `min-h-[44px]` across all interactive buttons and links.
- **Input Styles:**
  - **Dark Forms:** `h-11 rounded-xl border border-white/15 bg-white/5 px-3.5 text-base md:text-sm text-white placeholder:text-white/45 focus-visible:ring-2 focus-visible:ring-[#D6A957]/60 focus-visible:border-[#D6A957]/60`.
  - **Light Forms:** `h-11 rounded-xl border border-[#E2DDD5] bg-white px-3.5 text-base md:text-sm text-[#18130D] placeholder:text-[#6F685E] focus-visible:ring-2 focus-visible:ring-[#B38A48]/50`.
  - **Form Labels:** `text-xs font-mono uppercase tracking-wider` (`text-white/80` on dark, `text-[#6F685E]` on light).
- **Card Styles:**
  - Single-layer flat or subtle-frosted framing with `1px` borders (`border-white/12` on dark, `border-[#E2DDD5]` on light), `p-6 sm:p-8`, **never nest cards inside cards** (`DESIGN.md` anti-slop rule).
- **Border Radii:**
  - Pills & Status Tags: `9999px` (`rounded-full`)
  - Compact Controls / Small Badges: `8px–12px` (`rounded-lg` / `rounded-md`)
  - Buttons, Inputs, Standard Feature/Product Cards: `18px` (`rounded-xl` matching SaaS `--radius-xl` ~`18.4px`, or unified `12px`/`16px` scale)
  - Navbar, Showcase Frames, Modals & Hero Media: `22px–24px` (`rounded-2xl`)
- **Shadows:**
  - Restraint first—rely on `1px` borders. Use subtle ambient lift on light cards (`0 1px 2px rgba(0,0,0,0.06), 0 12px 32px -18px rgba(0,0,0,0.22)`), deep vignette on dark hero frames (`0 24px 60px -24px rgba(0,0,0,0.8)`), and subtle gold bloom only on featured highlights (`0 0 28px -6px rgba(214,169,87,0.18)`).
- **Spacing Conventions:**
  - Max content width `max-w-6xl` (`1152px`) for marketing/catalog pages; `max-w-5xl` (`1024px`) for focused pricing/quote forms; `max-w-4xl` (`896px`) for legal/prose.
  - Horizontal padding `px-4 sm:px-6`; section vertical rhythm `py-12` to `py-20`; form field gaps `gap-4` / `space-y-5`; grid gutters `gap-6` to `gap-10`.
- **Icon Style:**
  - `lucide-react` outline icons (`strokeWidth={2}`), `14px–16px` (`size-3.5`/`size-4`) inline with text/buttons, `20px` (`size-5`) nav triggers, `32px` (`size-8`) confirmation/empty badges.
- **Navigation Style:**
  - Floating sticky translucent header (`fixed top-3 sm:top-4 inset-x-0 max-w-6xl mx-auto px-4`, inner `rounded-2xl bg-[#110C07]/90 backdrop-blur-xl border border-white/12`), clear division links (**Hardware**, **Software**, **Events** + Contact/About), right primary quote CTA, and mobile right-slide drawer (`min-h-[44px]` items).
- **Responsive Principles:**
  - Mobile-first `1 -> 2 -> 3/4` column grids across Tailwind `sm` (`640px`), `md` (`768px`), `lg` (`1024px`), `xl` (`1280px`); `text-base` inputs on `<768px` to prevent mobile Safari zoom; horizontal `overflow-auto` containers on comparison tables; `overflow-x-hidden` on root shell.

### Summary: What Must Stay Identical Across SaaS App & Parent-Brand Website
1. **Colour Core:** Deep obsidian `#110C07` dark stage + `#F4F1EA` / `#FCFAF6` warm-bone contrast + champagne gold `#D6A957` / `#B38A48` primary accents.
2. **Typography Stack:** `Instrument Serif` (`400`) headlines + `Outfit` UI/body + `JetBrains Mono` metadata/tags.
3. **Surface & Elevation Grammar:** `1px` crisp hairline borders, restrained shadows, zero card-inside-card nesting, and subtle dark glassmorphism on the floating navbar.
4. **Iconography & Interactive Feedback:** `lucide-react` stroke style, `StatusPill` tone semantics, and monospaced Reference ID confirmation receipts.
5. **Single Unified Brand Identity:** Standardize publicly under **one consistent parent/product brand name** across website copy, screenshots, share fallback pages, and SaaS admin headers.
