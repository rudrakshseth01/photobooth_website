# Shared Brand Design System

Consolidated from `EXISTING_SAAS_DESIGN_SYSTEM_AUDIT.md` for the parent-brand website (**Hardware**, **Software (SaaS)**, and **Event Services**).

## 1. Visual Identity: Luxury Noir + Ink-on-Bone Editorial
- **Dark Stage (`--stage`)**: `#110C07` (deeper media stage `#0A0704`, elevated dark card `#1D1711`, secondary dark surface `#29231C`, frosted `rgba(255,255,255,0.03)` with `rgba(255,255,255,0.12)` 1px border).
- **Warm Bone (`--background` / `--bone`)**: `#FCFAF6` (editorial contrast `#F4F1EA`, white cards `#FFFFFF`, primary ink `#18130D`, secondary `#6F685E`, hairline border `#E2DDD5`, secondary fill `#F4F0E8`).
- **Accents**:
  - Champagne Gold Primary CTA (on dark): `#D6A957` (`#110C08` ink)
  - Warm Gold Secondary Accent: `#B38A48`
  - High-Contrast Bronze (on bone): `#7A5B14`
- **Semantic Feedback**:
  - Success: `#38A065` (light) / `#47B777` (dark)
  - Warning: `#EFAD32` (light) / `#F7B83D` (dark)
  - Destructive: `#D53136` (light) / `#E9504D` (dark)

## 2. Typography
- **Display (`font-display`)**: `Instrument Serif`, Georgia, serif — weight `400` regular & italic ONLY (never `font-bold`), `-0.01em` tracking, Hero H1 `36px–60px` (`leading-[1.06]`), Section H2 `28px–36px`.
- **Body & UI (`font-sans`)**: `Outfit`, system-ui, sans-serif — weights `400`, `500`, `600`.
- **Metadata & Specs (`font-mono`)**: `JetBrains Mono`, monospace — weights `400`, `500`, `tabular-nums`; eyebrows `11px` uppercase `tracking-[0.2em]`.

## 3. Component Rules
- Single-layer cards with `1px` hairline borders (`rounded-xl` or `rounded-2xl`). Never nest cards inside cards.
- Primary buttons: `h-12 px-6 rounded-xl bg-[#D6A957] text-[#110C08] font-semibold hover:brightness-110 active:scale-[0.98]`.
- Inputs: `h-11 rounded-xl`, `text-base md:text-sm` (prevents iOS Safari auto-zoom).
- Minimum mobile touch target: `44px`.
- Icons: `lucide-react` outline icons (`strokeWidth={2}`).
