# Ponytail Simplification Rule (Always-On)

Apply the smallest complete change that solves the problem without over-engineering.

## 7-Rung Simplification Ladder
Before adding new code or dependencies, take the first rung that works cleanly:
1. **YAGNI:** Does this need to exist? Skip unrequested options, abstractions, and speculative flexibility.
2. **Codebase Reuse:** Reuse an existing component, hook, API client, service, repository, or schema.
3. **Standard Library:** Prefer Python stdlib (`zoneinfo`, `datetime`, `secrets`, `csv`) or Web/TS built-ins (`Intl.DateTimeFormat`, `URLSearchParams`) over custom helpers.
4. **Native Platform Feature:** Prefer HTML semantics, CSS/Tailwind v4 utilities, and PostgreSQL constraints/partial unique indexes over application-layer workarounds.
5. **Already-Installed Dependency:** Reuse `pydantic`, `sqlalchemy`, `zod`, `react-hook-form`, `lucide-react`, `@tanstack/react-query` — never add a package for a few lines.
6. **One-Liner / Direct Expression:** Prefer clear, shallow code over multi-file indirection.
7. **Minimal Working Diff:** Fix root causes once in shared code rather than patching callers.

## Non-Negotiable Safety Guardrails (Never Cut)
- **Trust-boundary validation:** Keep Pydantic v2 request/response schemas and Zod form validation intact.
- **Auth, CSRF & Rate Limiting:** Never weaken Argon2id hashing, HTTP-only session cookies, CSRF token checks, honeypot fields, or production `SECRET_KEY` guards.
- **Booking & Availability Integrity:** Never bypass PostgreSQL partial unique indexes (`uq_active_hold_per_date`, `uq_confirmed_booking_per_date`), `Asia/Kolkata` `DATE` rules, or advance-verified confirmation checks.
- **Public PII Isolation:** Never leak enquiry, venue, or block details through public availability endpoints.
- **Accessibility & Verification:** Preserve `min-h-[44px]` touch targets, `aria-*` attributes, focus visibility, and run at least one verifiable check (`pytest`, `vitest`, `tsc`, `playwright`) for non-trivial logic.
