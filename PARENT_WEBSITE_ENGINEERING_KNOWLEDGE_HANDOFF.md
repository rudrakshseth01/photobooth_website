# Parent Website Engineering Intelligence, Tooling & Skills Handoff

> **Source Repository (Audited):** `F:\photo_booth_lovable\lovable_app\booth-masterpiece` (**Frame The Fit Software** — SaaS Division)
> **Target Repository:** `F:\photo booth website` (**Frame The Fit** — Parent Brand Website & Commercial Operations)
> **Audit Date:** December 17, 2026
> **Constraints Observed:** Strictly zero modifications to `F:\photo booth website`, zero SaaS code changes, zero package installs, zero secrets exposed.

---

## 1. Executive Summary

The SaaS repository (`booth-masterpiece`) achieved high AI-CLI productivity through **six reinforced layers**:

1. **Deterministic Agent Operating Rules (`AGENTS.md` + `DESIGN.md`)** that establish a strict **Source-of-Truth Hierarchy** (Source Code & Schema > Graphify Graph > Conversation > Docs) so stale docs never cause hallucinated edits.
2. **Scoped Workflow Skills (`.agents/skills/`)** pairing task-specific engineering protocols (`feature-development`, `database-changes`, `debugging`, `production-check`, `ui-development`) with strict anti-overengineering enforcement (**Ponytail**) and domain frontend aesthetics (**Taste Skills**).
3. **Zero-Orphan Browser Automation (`Playwright`)** using two complementary patterns: TypeScript E2E specs spinning up an **in-process Vite dev server** against headless Chromium (`tests/*.spec.ts`), and Python Playwright multi-viewport screenshot capture/verification (`scripts/capture_screens.py`, `scripts/verify_guest_booth_browser.py`).
4. **Codebase Structural Intelligence (`Graphify`)** built via `graphifyy` + Tree-sitter into `graphify-out/graph.json`, queried cheaply via reusable Python scripts (`query_functions.py`, `trace_callers.py`) without loading entire source trees into LLM context.
5. **Security & Supply-Chain Tooling**: multi-phase `.agents/skills/security-audit/` methodology with JSON schema validators, `eslint.config.js` custom import restrictions, `repomix.config.json` secret-checked context bundling, and `bunfig.toml` 24-hour package-release quarantine.
6. **Structured Verification Culture**: TypeScript strictness (`tsconfig.json`), automated regression checks, and non-skipping release checklists.

**Honest Counter-Audit (What NOT to Copy):**
- Do **not** replicate the SaaS repo's historical bloat: `156` one-off scripts in `scripts/`, `60+` point-in-time Markdown audit/phase reports across root and `docs/`, or stale doc drift (for example, `docs/DATABASE.md` still references `18` migrations while `migrations_saas/` actually holds `47` SQL files).
- **Important Baseline Observation on Parent Repo (`F:\photo booth website`):** Inspection of `F:\photo booth website` shows it already possesses solid foundations (`AGENTS.md`, `.agents/rules/project-engineering-standards.md`, `docs/{API,DATABASE,SECURITY,TESTING,DEPLOYMENT}.md`, `backend/.venv` with `pytest`/`ruff`/`mypy`, and `.agents/skills/` for `fastapi`, `python-testing-patterns`, `seo`, `accessibility`, `supabase-postgres-best-practices`, `cloudflare`). However, its `graphify-out/GRAPH_REPORT.md` currently suffers from indexing `backend/.venv` (`645 files · ~958,308 words` dominated by Graphify/library internals like `_make_id` and `engine.py`), and it **lacks** Playwright E2E/responsive browser tests, Ponytail anti-blop discipline, `DESIGN.md` anti-slop UI guardrails, Graphify query helper scripts, Repomix config, and SaaS-style workflow runbooks (`debugging`, `database-changes`, `production-check`, `security-audit`).

---

## 2. SaaS Repository Engineering Environment Overview

| Layer | SaaS Implementation (`booth-masterpiece`) | Status (Installed / Configured / Used / Doc-Only) |
|---|---|---|
| **Runtime & Framework** | TanStack Start (`1.170.0`), TanStack Router (`1.170.46`), React `19.2.0`, Vite `8.4.1`, Nitro `3.0.260603-beta`, TypeScript `^5.8.3` | Installed & Active (`package.json`) |
| **Root Agent Governance** | `AGENTS.md` (truth hierarchy, invariants, skills map, doc sync rules), `DESIGN.md` (OKLCH tokens, z-index, anti-slop) | Configured & Active |
| **Hidden Agent Directories** | `.agents/` (`plugins/`, `rules/`, `skills/`, `security-audit/`), `.claude/settings.local.json`, `.impeccable/config.local.json`, `.lovable/project.json` | Active (`.claude/settings.local.json` contains local API auth config — **never commit**) |
| **Duplicate Legacy Skills Mirror** | Top-level `skills/` (`database-changes`, `debugging`, `feature-development`, `production-check`, `ui-development`) | Legacy copy alongside `.agents/skills/` |
| **Browser E2E & Screenshots** | `@playwright/test ^1.63.0` (CLI `1.65.2`), Python `playwright 1.62.0` (`.venv`) / `1.61.0` (`venv`), Chromium cache in `%LOCALAPPDATA%\ms-playwright` | Installed & Actively Used (`tests/*.spec.ts`, `scripts/*.py`) |
| **Codebase Graph (`Graphify`)** | Python `graphifyy 0.9.119` (`venv_graphify/`, `venv/`) & `0.9.48` (global), `networkx 3.4.2`/`3.6.1`, `tree-sitter 0.25.2`, `graphify-out/` | Installed, Generated (`4474` nodes, `10903` edges), Scripted |
| **Anti-Overengineering (`Ponytail`)** | `.agents/plugins/ponytail/`, `.agents/rules/ponytail.md`, `.agents/skills/ponytail*` (`6` skills) | Configured & Actively Loaded |
| **Design Skills (`Taste` / `Impeccable`)** | `skills-lock.json` (`6` Taste skills in `.agents/skills/`), `.impeccable/config.local.json` | Taste skills Active; `npx impeccable` CLI **doc-only** (not in `package.json`) |
| **Context Bundler (`Repomix`)** | `repomix ^1.19.0` + `repomix.config.json` + npm scripts `repomix`, `repomix:booth` | Installed & Configured |
| **CDP Browser Inspector** | `chrome-devtools-mcp ^1.15.0` (devDependency) + Antigravity global `browser` subagent / Chrome DevTools skills | Installed; requires Chrome remote debugging (`DevToolsActivePort`) |
| **Security & Lint** | `.agents/skills/security-audit/` (`21` files + `.cjs` validators), `eslint ^10.16.0`, `typescript-eslint ^8.74.0`, `prettier ^3.7.3`, `bunfig.toml` | Configured & Active |
| **Database & Migration Track** | `migrations_saas/` (`47` SQL files), `supabase/migrations/` (`9` SQL files) | Active |
| **Verification Scripts** | `tests/` (`7` TS E2E specs/scripts), `scripts/` (`156` `.ts` / `.py` test, seed, & audit files) | Actively Executed |

---

## 3. Agent Instructions and Hierarchy

### Root Instruction Files Found
- **`AGENTS.md`**: Mandatory entrypoint read by the CLI. No `CLAUDE.md` or `GEMINI.md` files exist at repo root; agent behavior is centralized in `AGENTS.md` + `.agents/rules/`.
- **Why `AGENTS.md` works so well**:
  1. **Explicit Source-of-Truth Hierarchy**:
     ```text
     1. Current Codebase & Schema (src/, migrations_saas/, package.json) — PRIMARY TRUTH
     2. Graphify Knowledge Graph (graphify-out/graph.json & GRAPH_REPORT.md)
     3. Conversation History (rationale only, NEVER proof of current state)
     4. Documentation Files (docs/*.md, README.md)
     ```
  2. **Historical Trap Guardrails ("Never Resurrect Rejected Approaches")**: Lists architectural evolutions explicitly (e.g., signed URLs -> public deterministic URLs; `REPLICA IDENTITY FULL` -> reverted to `DEFAULT`; `localhost` QR -> dynamic LAN/hotspot IP discovery) so an AI reading old PRs or docs does not re-introduce retired patterns.
  3. **Non-Negotiable Critical Invariants Section**: Bullet list of 5 system invariants every edit must preserve.
  4. **Mandatory Verification Gate**: Explicit commands (`npx tsc --noEmit`, lifecycle/hotspot/phase tests) required before closing any task.
- **Hidden Agent Rules & Local Tool Files**:
  - `.agents/rules/ponytail.md` — Always-on rule enforcing the 7-rung simplification ladder.
  - `.impeccable/config.local.json` — Local consent hook `{ "hook": { "consent": "accepted" } }`.
  - `.lovable/project.json` — Legacy scaffold metadata.
  - `.claude/settings.local.json` — Local OpenRouter/Anthropic proxy config & CLI allowlist (`Bash(python *)`, `WebFetch(...)`). **Security Warning:** contains an API auth token locally; never create un-gitignored `.claude/settings.local.json` in tracked repos.

---

## 4. Skills and Specialized Workflows

### A. Workspace Engineering & Security Skills (`.agents/skills/`)
| Skill | Path | Primary Purpose | Parent Relevance |
|---|---|---|---|
| `feature-development` | `.agents/skills/feature-development/SKILL.md` | Persona classification -> doc review -> reuse check -> security invariants -> minimal plan -> verification (`npx tsc --noEmit` + tests) | **Adaptable** (map tiers to Public / Hardware / Events / Commercial Admin + React/FastAPI/Pydantic) |
| `database-changes` | `.agents/skills/database-changes/SKILL.md` | Pre-change schema audit, multi-tenant RLS checks, `REPLICA IDENTITY DEFAULT`, idempotent DDL | **Adaptable** (adapt to Alembic migrations, async SQLAlchemy models, PostgreSQL exclusions/unique partial indexes, IST `DATE` rules) |
| `ui-development` | `.agents/skills/ui-development/SKILL.md` | Operational UI tiers, design token enforcement, `48px` touch targets, state checklist (loading/empty/error/disabled) | **Adaptable** (map tiers to Parent Luxury Stage Public + Commercial Admin + Editorial Warm-Bone bands) |
| `debugging` | `.agents/skills/debugging/SKILL.md` | 6-step root-cause protocol + subsystem diagnostic runbooks (Camera, Compositor, Hotspot, Outbox Sync) | **Adaptable** (replace subsystems with FastAPI/CORS, Alembic/Postgres Availability Holds, Booking Conflict Errors, Vite Proxy) |
| `production-check` | `.agents/skills/production-check/SKILL.md` | Repeatable pre-deploy verification script list & security/offline checklist | **Adaptable** (run `tsc`, `vite build`, `vitest`, `pytest`, `ruff`, `mypy`, Playwright E2E, SEO/cors checks) |
| `security-audit` | `.agents/skills/security-audit/` (`21` files) | Defensive 6-phase audit guide + domain checklists (`WEB-PROTOCOL-AND-AUTH.md`, `DATA-ISOLATION-AND-LIFECYCLE.md`, `CLIENT-SIDE.md`, `CLOUD-AND-DEPLOYMENT.md`) + `validate-findings.cjs` / `validate-coverage-ledger.cjs` | **Reusable / Adaptable** (Guidance mode checklist fits FastAPI + Argon2/CSRF + PII protection cleanly) |

### B. Anti-Overengineering Skills (`.agents/skills/ponytail*` & `.agents/plugins/ponytail/`)
Six skills installed locally (`ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help`) backed by `.agents/plugins/ponytail/plugin.json` and `.agents/rules/ponytail.md` (**see Section 7**).

### C. Visual Design Skills (Pinned in `skills-lock.json` from `Leonxlnx/taste-skill`)
Six design skills exist under `.agents/skills/`:
- `design-taste-frontend` (anti-slop landing pages, "Design Read" before code, configurable dials for variance/motion/density)
- `high-end-visual-design` (Luxury dark surfaces, champagne accents, hairline borders)
- `minimalist-ui` (Editorial warm-bone contrast, flat clarity, zero heavy drop shadows)
- `image-to-code` (Design-to-React translation rules)
- `imagegen-frontend-web` & `imagegen-frontend-mobile` (Reference image prompts only — not needed if parent relies strictly on real product/event photography)

### D. Global Machine Plugins Observed (Shared Across Workspace CLIs)
Global Antigravity/plugin skills available on this Windows host under `C:\Users\rudra\.gemini\` include:
- `chrome-devtools-plugin` (`chrome-devtools`, `a11y-debugging`, `cookie-debugging`, `debug-optimize-lcp`, `inspect-in-devtools`, `memory-leak-debugging`, `troubleshooting`)
- `graphify` (`C:\Users\rudra\.gemini\config\skills\graphify\SKILL.md`)

*(Note: `skills/` at repo root mirrors `5` older copies of `database-changes`, `debugging`, `feature-development`, `production-check`, and `ui-development` referencing "Moment Maker Pro". The parent repo should avoid keeping duplicate skill folders—keep one canonical `.agents/skills/` root.)*

---

## 5. Playwright Audit

### Installation & Exact Versions Verified
- **Node/TypeScript:** `@playwright/test` `^1.63.0` declared in `package.json`; installed CLI binary (`npx playwright --version`) reports **`Version 1.65.2`**.
- **Python:**
  - `.venv\Scripts\python.exe`: `playwright 1.62.0`
  - `venv\Scripts\python.exe` & `venv_graphify\Scripts\python.exe`: `playwright 1.61.0`
- **Browser Cache:** Chromium & headless shells cached locally under `%LOCALAPPDATA%\ms-playwright` (`chromium-1187`, `chromium-1228`, `chromium-1234`, `chromium-1243`, `chromium-1255`, plus `chromium_headless_shell-*` and `ffmpeg-*`).

### Configuration & Execution Architecture
- **Config File (`playwright.config.ts`):**
  - `testDir: "./tests"`, `timeout: 60000`, `expect.timeout: 15000`, `workers: 1`, `fullyParallel: false`, `trace: "on-first-retry"`, viewport `1280x900`, `permissions: ["camera"]`, `headless: true`, project `Desktop Chrome`.
- **Two Distinct Usage Patterns Actually Used in SaaS:**
  1. **Self-Contained TypeScript E2E via Programmatic Vite + Playwright (`tests/*.spec.ts`):**
     - Files: `tests/e2e_kiosk_touch_capture.spec.ts`, `tests/e2e_designer_to_kiosk_sync.spec.ts`, `tests/e2e_offline_hotspot_share.spec.ts`, `tests/e2e_cross_device_responsive.spec.ts`, `tests/e2e_outbox_persistence.spec.ts`.
     - **Key Innovation:** Instead of relying on `webServer:` CLI spawning (which often leaves orphaned node processes on Windows), these files import `{ chromium } from "playwright"` and `{ createServer } from "vite"`, start Vite on an isolated port (`await viteServer.listen()`), run assertions/responsive checks across `1920x1080`, `1080x1920`, `1024x768`, `390x844`, optionally block WAN requests (`page.route(...)`), capture screenshots, and cleanly close Vite in `finally { ... }`. Run directly via `npx tsx tests/<file>.spec.ts`.
     - **Important Caveat:** Because those `.spec.ts` files use a custom `assert(...)` helper rather than `import { test } from '@playwright/test'`, running raw `npx playwright test` alone would fail unless specs use `@playwright/test`'s `test()` wrapper—verify how specs are written before invoking `npx playwright test`.
  2. **Python Playwright Responsive & Screenshot Scripts (`scripts/*.py`):**
     - Files: `scripts/capture_screens.py`, `scripts/verify_guest_booth_browser.py`, `scripts/e2e_screenshot_verifier.py`, `scripts/capture_booth_preview.py`, `scripts/capture_memories_rendered.py`, `scripts/test_playwright_*.py`, `scripts/test_batch02_playwright_diagnostics.py` (`03/04/05/09b`).
     - Use `playwright.async_api.async_playwright()` against a running server (`http://localhost:8080`), inspect DOM state (`aria-pressed`, `scrollWidth <= innerWidth`), test click/hover/drawer interactions, and dump PNG screenshots for direct visual inspection by the CLI (`read_file` on image).

### Parent Website Adaptation Value (`React + Vite + FastAPI`)
**High Impact — Recommended (Adapted).** A lightweight Playwright harness in `F:\photo booth website\frontend\` immediately covers gaps Vitest/jsdom cannot test:
- Real horizontal overflow checks (`document.documentElement.scrollWidth <= window.innerWidth`) at `390x844`, `768x1024`, `1280x800`.
- Mobile navigation drawer open/close and sticky header overlap checks.
- **Full Customer Journeys with Mocked OR Live API Routes:** Verify `PublicAvailabilityCalendar` date selection -> `EventEnquiryForm` submission, `/hardware/:slug` spec rendering -> `HardwareEnquiryForm` submission, cross-domain SaaS CTA destination verification (`/software` -> `framethefitapp.vercel.app`), and `/admin/login` -> Admin Availability Calendar guard.
- Real screenshot capture of updated UI pages (`Home`, `Hardware`, `Events`, `Contact`) for visual verification when Chrome DevTools MCP is unavailable.

---

## 6. Graphify Audit

### Actual Implementation Inspected
- **Type:** Python CLI/library (`graphifyy`) paired with a global skill (`C:\Users\rudra\.gemini\config\skills\graphify\SKILL.md`) and repo-local build + query scripts inside `graphify-out/` and `scripts/query_graphify_groundings.py`. **No dedicated Graphify MCP server is running in repo config** (`graphify --mcp` is available on demand via the installed package, while day-to-day queries read `graphify-out/graph.json` via Python).
- **Installed Versions Found:** `graphifyy 0.9.119` (`networkx 3.4.2`, `tree-sitter 0.25.2`, `tree-sitter-python 0.25.0`, `tree-sitter-typescript 0.23.2`, etc.) inside `venv_graphify/` & `venv/`; `graphifyy 0.9.48` globally.
- **Generated Artifacts in SaaS (`graphify-out/`):**
  - `graph.json` (nodes with `id`, `label`, `type`, `source_file`; edges with `source`, `target`, `relation`)
  - `graph.html` (interactive browser visualization)
  - `GRAPH_REPORT.md` (`40` core files, `4474` nodes, `10903` edges, `316` communities, `97% EXTRACTED`, `3% INFERRED`)
  - `manifest.json`, `.graphify_manifest.json`, `.graphify_labels.json`, `cost.json`, `cache/`
- **Custom Helper Scripts (Why SaaS Graphify Worked Well):**
  - `graphify-out/run_graphify.py`: Orchestrates `detect()` -> `extract()` (AST, `0` LLM tokens) -> optional `.graphify_semantic.json` merge -> `build_from_json()` -> `cluster()` -> `god_nodes()` -> `to_json()`, `to_html()`, `GRAPH_REPORT.md`.
  - `graphify-out/query_functions.py`: Searches `graph.json` for domain symbol nodes and prints callers/callees + `source_file` in milliseconds.
  - `graphify-out/trace_callers.py`: Traces reverse callers (`edges` where `target == symbol_id`) across store/server-function boundaries.
  - `graphify-out/map_booth_architecture.py`: Groups nodes cleanly into architectural subsystems (`Crypto & CAS`, `Storage & Media`, `Store`).

### Critical Finding About Parent Repo's Existing `graphify-out/`
Inspecting `F:\photo booth website\graphify-out\GRAPH_REPORT.md` revealed a concrete quality defect:
- **Parent current report:** `645 files · ~958,308 words`, `7214 nodes · 13740 edges`, top hubs = `_make_id`, `_read_text`, `extract.py`, `engine.py`, `watch.py`, `cli.py`.
- **Root cause:** Graphify scanned Python virtual environment internals (`backend/.venv/`) or external dependency/package source instead of just `frontend/src` and `backend/app`!
- **Recommendation for Parent:** Add `.graphifyignore` (excluding `backend/.venv`, `node_modules`, `dist`, `graphify-out`), rebuild Graphify cleanly on `frontend/src/`, `backend/app/`, `backend/migrations/`, and `docs/` (`~40–60` app files, `0` LLM tokens for pure AST or minimal semantic extraction), and adopt a small `graphify-out/query.py` helper script modeled on SaaS `query_functions.py` / `trace_callers.py`.

---

## 7. Ponytail Audit

### What Ponytail Actually Is
Ponytail is an **agent behavior protocol** packaged as a Workspace Plugin + Always-On Rule + 6 Slash-Command Skills:
- **Rule:** `.agents/rules/ponytail.md`
- **Plugin Manifest:** `.agents/plugins/ponytail/plugin.json` (`{ "name": "ponytail" }`)
- **Skills:** `.agents/skills/ponytail/SKILL.md` (default `full`, supports `lite | full | ultra`), plus `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help`.

### Core Mechanism (The 7-Rung Ladder)
Before writing any code, after reading and tracing the full flow end-to-end:
1. **YAGNI:** Does this need to exist at all?
2. **Codebase Reuse:** Reuse an existing helper/util/type in the codebase.
3. **Stdlib:** Use language built-ins (`Intl.DateTimeFormat`, `crypto`, Python `datetime`/`zoneinfo`).
4. **Native Platform Feature:** `<input type="date">`, CSS, PostgreSQL constraints/unique partial indexes over application code.
5. **Already-Installed Dependency:** Reuse `zod`, `lucide-react`, `pydantic`, `sqlalchemy`—no new packages for trivial tasks.
6. **One-Liner:** One clean expression beats multi-file indirection.
7. **Minimal Working Code:** Shortest verified root-cause diff (fix the shared helper/guard once, not N callers).

### Crucial Safety Guardrails ("When NOT to be lazy")
Ponytail explicitly forbids cutting:
- Input validation at trust boundaries (Pydantic schemas, Zod schemas)
- Data-loss / concurrency error handling (PostgreSQL unique conflict checks, CSRF, Argon2 auth)
- Security & accessibility fundamentals (`min-h-[44px]`, `aria-*`, focus visibility)
- At least **one runnable check** for any non-trivial logic branch

**Verdict for Parent (`F:\photo booth website`):** **Highly Reusable (Recommended substantially as-is).** Prevents bloat in a lean commercial React + FastAPI codebase (avoids adding unrequested factories, speculative abstractions, or heavy UI/backend libraries). Also supports `/ponytail-review` on diffs and `ponytail:` debt markers.

---

## 8. Other Tools and Integrations

| Tool / Config | Evidence in SaaS Repo | Purpose & Active Status | Value for Parent Repo |
|---|---|---|---|
| **Repomix** (`repomix ^1.19.0`) | `repomix.config.json`, `package.json` scripts `repomix` & `repomix:booth` | Packs `src/`, `docs/`, migrations into `repomix-output.xml` while stripping images/lockfiles/caches & scanning for secrets (`enableSecurityCheck: true`) | **Optional / Nice-to-Have** (Parent repo is compact; easily installed as devDep or run on demand with `npx repomix` + `repomix.config.json`) |
| **ESLint + Prettier** | `eslint.config.js`, `.prettierrc`, `.prettierignore`, `package.json` (`lint`, `format`) | Enforces React Hooks rules + custom `no-restricted-imports` rule blocking wrong-runtime imports (`server-only` in TanStack) | **Adaptable** (Parent currently only runs `tsc --noEmit` for `"lint"`; adding ESLint + a `no-restricted-imports` rule blocking `@supabase/supabase-js` or backend secrets inside `frontend/src` adds strong guardrail!) |
| **TypeScript Ultra-Strict Config** | `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`) | Catches `undefined` array/record accesses and optional-prop drift at compile time | **Inspectable / Adaptable** (Check `F:\photo booth website\frontend\tsconfig.json` and align `noUncheckedIndexedAccess` if practical) |
| **Bun Supply-Chain Guard** | `bunfig.toml` (`minimumReleaseAge = 86400`, `saveTextLockfile = true`) | Blocks installing npm packages published `< 24h` ago against supply-chain hijacks | **Reusable** (Drop-in file if `bun` is ever used; harmless otherwise) |
| **Chrome DevTools MCP** | `package.json` (`chrome-devtools-mcp ^1.15.0`) + global MCP server | Live browser DOM, console, network egress & LCP audits via CDP | **Optional** (Already available globally; requires launching Chrome with remote debugging enabled) |
| **Python Backend Hygiene (Observed in Parent vs SaaS)** | SaaS `dslr-integration` unused zip/cache vs Parent active `pytest`, `ruff`, `mypy` | Parent backend tooling (`pytest` + `ruff` + `mypy`) is already clean | Keep parent backend stack lean |

---

## 9. Important Markdown Knowledge Files (SaaS Inventory)

### Permanent Knowledge Documents vs Historical / Point-in-Time Reports
| File Path | Purpose | Scope | CLI Benefit | Reusability | Priority |
|---|---|---|---|---|---|
| `AGENTS.md` | Master operating rules, source-of-truth hierarchy, invariants, skills index, verification commands | Entire SaaS repo | Prevents wrong assumptions, enforces verification | **Adaptable** (Parent has `AGENTS.md`; upgrade it with Source-of-Truth hierarchy & "Rejected Approaches" guardrails) | **High** |
| `DESIGN.md` | Semantic OKLCH palette, 3 fonts, depth/glass rules, `48px` touch targets, Z-index scale, Taste anti-slop rules | Frontend UI (`/booth`, `/admin`, `/s/$shareId`) | Keeps dark/bone luxury styling & prevents AI-builder slop | **Adaptable** (Merge SaaS anti-slop rules + Z-index/depth specs into parent `SHARED_BRAND_DESIGN_SYSTEM.md` or root `DESIGN.md`) | **High** |
| `docs/TOOLING_AND_CODE_INTELLIGENCE.md` | Explains Repomix, Playwright, Impeccable, Taste Skills, Chrome DevTools MCP, Ponytail | Engineering workflow | Fast onboarding to tooling & commands | **Adaptable** | **High** |
| `docs/ARCHITECTURE.md` | System layers, state/storage boundaries, deployment topology | System architecture | Instant mental model of routes & data flow | **Adaptable** (Parent already has `ARCHITECTURE.md`) | **Medium** |
| `docs/FLOWS.md` | Step-by-step state diagrams (capture -> print -> QR -> hotspot -> outbox sync) | Execution flows | Crucial before modifying stateful multi-step user journeys | **Adaptable** (Equivalent for Parent: Enquiry -> Hold -> Advance Payment -> Confirmed Booking flow) | **Medium** |
| `docs/DATABASE.md` | Schema, indexes, RLS, storage contracts *(note: drifted at 18 vs 47 migrations)* | Supabase Postgres + Storage | SQL & RLS ground truth once verified against migrations | **Adaptable** (Parent already maintains `docs/DATABASE.md`) | **Medium** |
| `docs/BUSINESS_RULES.md` | State constraints, limits, RBAC boundaries | Domain rules | Prevents accidentally relaxing business logic | **Adaptable** (Document Parent IST booking rules, hold expiries, non-reservation of enquiries) | **High** |
| `docs/DECISIONS.md` | ADRs explaining *why* patterns changed | Architectural trade-offs | Stops CLI from reverting intentional choices | **Reusable Pattern** (Parent already has `DECISIONS.md`) | **Medium** |
| `docs/CURRENT_STATE.md` | Active status, working features, known gaps | Runtime state | Baseline readiness snapshot | **Adaptable** (Parent already uses `PROJECT_STATUS.md`) | **Low** |
| `README.md` | Prerequisites, `.env` vars, key dev commands, hotspot guide | Developer quickstart | Fast bootstrap | **Adaptable** (Parent already has `README.md`) | **Low** |
| `docs/audits/*`, `docs/authorization-audit/*`, `docs/e2e/*`, `docs/architecture/*`, `docs/refactoring_phases/*`, `docs/saas/*`, `PHASE_10_*.md`, `WEBSITE_BUYER_PERSPECTIVE_AUDIT.md`, `GALLERY_PRIVACY_RELEASE_READINESS.md`, `CLOUD_DESIGN_HOSTING_ARCHITECTURE.md` | Point-in-time RCA reports, design audits, migration phase plans, release readiness snapshots | Historical milestones | Context on past bugs ONLY — **not** reliable current truth | **SaaS-Specific / Historical** — **Do NOT replicate this document sprawl** | **Low** |

---

## 10. Reusable vs. SaaS-Specific Capabilities

| Capability | Classification | Reason |
|---|---|---|
| **Ponytail plugin/rule/skills** (`.agents/rules/ponytail.md`, `.agents/skills/ponytail*`) | **A. Reusable** | Stack-agnostic engineering discipline; maps cleanly to React + Vite + FastAPI + Alembic |
| **Frontend Taste / Anti-Slop Design Rules** (`design-taste-frontend`, `high-end-visual-design`, `minimalist-ui`, `DESIGN.md` guardrails) | **A. Reusable** | Same visual identity (Luxury Noir Obsidian + Warm Bone + Champagne Gold + Instrument Serif / Outfit / JetBrains Mono) |
| **Security Audit Checklist Harness** (`.agents/skills/security-audit/` in Guidance Mode) | **A. Reusable** | Framework-neutral web/API/DB threat checklists (`WEB-PROTOCOL-AND-AUTH.md`, `ATTACK-CLASSES.md`) |
| **`AGENTS.md` Source-of-Truth Hierarchy + Historical Decision Guardrails** | **A. Reusable** | Prevents stale docs/conversation history from overriding code in any repo |
| **Playwright In-Process Vite E2E & Python Screenshot Pattern** | **B. Adaptable** | Replace `/booth` & IndexedDB mocks with `/hardware`, `/events/availability`, `/contact`, and `/admin/*` journeys + API route mocks or FastAPI test server |
| **Graphify Config + Custom Python Query Helpers (`query.py`)** | **B. Adaptable** | Already started in parent repo, but MUST fix ignore scope (`backend/.venv`) and add lightweight query helpers |
| **Workflow Skills (`feature-development`, `database-changes`, `debugging`, `production-check`, `ui-development`)** | **B. Adaptable** | Rewrite internals for FastAPI + Pydantic v2 + SQLAlchemy 2.x + Alembic + Cookie/CSRF Admin Auth + IST Calendar Holds |
| **Repomix (`repomix.config.json`)** | **B. Adaptable** | Swap `supabase/migrations` & `src/` paths for `frontend/src/`, `backend/app/`, `backend/migrations/`, and `docs/` |
| **Custom ESLint Boundary Guardrails** | **B. Adaptable** | Enforce parent invariant: block Supabase client SDK / backend secrets from `frontend/src` imports |
| **Canvas 2D Compositor / `gifenc` / `idb-keyval` / IndexedDB Outbox / Hotspot IP Sharing** | **C. SaaS-Specific** | Strictly kiosk/offline-share domain logic; Parent must NEVER rebuild SaaS kiosk or photo capture |
| **Supabase Auth Middleware / `migrations_saas/` / `booth-shares` / `appliance-auth`** | **C. SaaS-Specific** | Parent uses FastAPI + Argon2/HTTP-only cookies + PostgreSQL directly (never `@supabase/supabase-js` in frontend) |
| **Desktop DSLR (`gPhoto2`/`digiCamControl`) docs & `156` batch test scripts** | **C. SaaS-Specific** | Unneeded historical complexity |
| **Built-in `imagegen-frontend-*` AI image skills** | **D. Optional (Skip)** | Brand sync already mandates genuine physical booth/event photography on parent site rather than AI-generated imagery |
| **`npx impeccable` CLI / Chrome DevTools MCP local scripts** | **D. Optional** | Useful on demand for LCP/network audits; keep `DESIGN.md` anti-slop checklist even without CLI wrapper |

---

## 11. Parent Website Compatibility Assessment

| Parent Stack Component | Compatibility & Synchronization Notes |
|---|---|
| **React 19 + Vite 6 + Tailwind v4 (`frontend/`)** | **100% compatible** with SaaS `tests/*.spec.ts` programmatic Vite + Playwright pattern (`createServer` from `"vite"`), Taste/Minimalist UI skills, `DESIGN.md` tokens, and ESLint/TypeScript strict rules. |
| **Python 3.12 + FastAPI + SQLAlchemy 2 Async + Alembic (`backend/`)** | **100% compatible** with Python Playwright (installed cleanly inside `backend/.venv`), Graphify AST extraction for Python + TypeScript, `security-audit` Web/API checklist, and a FastAPI-adapted `database-changes` skill covering Alembic + `Asia/Kolkata` timezone + partial unique date-hold constraints (`uq_active_hold_per_date`, `uq_confirmed_booking_per_date`). |
| **Parent Commercial Architecture (Hardware / Events / SaaS Redirects)** | `ui-development` & `feature-development` skills must explicitly enforce the **Commercial Separation Invariant**: SaaS links use centralized `appConfig.saas` (`VITE_SAAS_*`), and public calendar/enquiry endpoints must never expose customer PII or auto-confirm bookings. |

---

## 12. Recommended Parent Knowledge Architecture

> Build on what `F:\photo booth website` **already has** rather than duplicating existing docs (`ARCHITECTURE.md`, `PROJECT_STATUS.md`, `DECISIONS.md`, `RUNBOOK.md`, `docs/{API,DATABASE,SECURITY,TESTING,DEPLOYMENT}.md`).

| Filename / Directory | Action | Purpose & Content | Inspired By (SaaS) | Stack-Specific Adaptation |
|---|---|---|---|---|
| `AGENTS.md` | **Update** | Add Source-of-Truth Hierarchy (Code/Schema > Graphify > History > Docs), Rejected Approaches / Invariants section, Ponytail rule reference, and Playwright verification gate | `AGENTS.md` | Reference `frontend/` + `backend/`, Alembic migrations, `Asia/Kolkata` rules, and `VITE_SAAS_*` separation |
| `.agents/rules/ponytail.md` & `.agents/skills/ponytail*/` | **Create / Copy** | 7-rung simplification ladder + `/ponytail-review`, `/ponytail-audit`, `/ponytail-debt` | `.agents/rules/ponytail.md` & `ponytail*` | Preserve Pydantic validation, CSRF checks, and SQLAlchemy conflict guards |
| `.agents/skills/feature-development/SKILL.md` | **Create** | Safe workflow across Public, Hardware, Events/Calendar, and Commercial Admin personas | `.agents/skills/feature-development` | Map to React Router + FastAPI `api -> services -> repositories -> models/schemas` |
| `.agents/skills/database-changes/SKILL.md` | **Create** | Protocol for Alembic migrations, Postgres constraints, overlap prevention, `DATE` vs `TIMESTAMPTZ` | `.agents/skills/database-changes` | Replace Supabase RLS DDL with Alembic `upgrade`/`downgrade`, partial unique indexes, and IST date integrity |
| `.agents/skills/debugging/SKILL.md` | **Create** | 6-step diagnostic sequence + FastAPI/CORS/Cookie/CSRF, Alembic, Calendar Availability, & Vercel Proxy runbooks | `.agents/skills/debugging` | Tailored to parent HTTP cookie/CSRF sessions, Postgres `DATABASE_URL` pooler, and Vite `/api` proxy |
| `.agents/skills/production-check/SKILL.md` | **Create** | Single pre-deploy checklist (`tsc`, `vite build`, `vitest`, `pytest`, `ruff`, `mypy`, Playwright E2E, `VITE_SAAS_*` link check, SEO/sitemap check) | `.agents/skills/production-check` | Unifies frontend + backend + browser verification |
| `.agents/skills/design-taste-frontend/`, `high-end-visual-design/`, `minimalist-ui/` | **Create / Sync** | Editorial Luxury Noir + Warm Bone design intelligence for public brand pages & commercial admin clarity | `skills-lock.json` (`taste-skill`) | Pair with `docs/design-system/SHARED_BRAND_DESIGN_SYSTEM.md` & `frontend/src/styles/index.css` |
| `.agents/skills/security-audit/` | **Create (Lightweight)** | Threat checklists for FastAPI cookies, CSRF, rate-limiting, honeypot, and public availability PII isolation | `.agents/skills/security-audit` | Run in **Guidance Mode** by default; ignore audit scratch output in `.gitignore` |
| `docs/TOOLING.md` (or add section to `docs/TESTING.md`) | **Create / Update** | Concise guide for Playwright E2E, clean Graphify usage, Ponytail, ESLint, and Repomix | `docs/TOOLING_AND_CODE_INTELLIGENCE.md` | Keep to 1 lean file; omit unverified `impeccable` CLI calls unless installed |
| `frontend/playwright.config.ts` & `frontend/tests/e2e_*.spec.ts` | **Create** | Browser E2E + responsive (`390x844`, `768x1024`, `1280x800`) + screenshot tests via programmatic Vite | `playwright.config.ts` + `tests/*.spec.ts` | Mock `/api/v1/*` via `page.route` or test against local FastAPI; include journey tests for Events, Hardware, Software links, and Admin login guard |
| `.graphifyignore` + `graphify-out/query.py` | **Create** | Exclude `backend/.venv`, `node_modules`, `dist`, `graphify-out` before rebuilding Graphify; query functions/callers via Python | `graphify-out/query_functions.py` & `trace_callers.py` | Fixes existing `645`-file `.venv`-polluted parent graph |
| `frontend/eslint.config.js` | **Create** | React Hooks + TypeScript lint + `no-restricted-imports` blocking `@supabase/supabase-js` or backend env leakage | `eslint.config.js` | Enforce parent architecture rules at lint time |
| `repomix.config.json` *(Optional)* | **Create** | Context bundle config for `frontend/src`, `backend/app`, `backend/migrations`, `docs` | `repomix.config.json` | Exclude `backend/.venv`, `dist/`, `node_modules/`, images, `.env*` |

---

## 13. Recommended Implementation Priorities

1. **Priority 1 (Immediate — High ROI, Zero Risk):**
   - Create `.graphifyignore` in `F:\photo booth website` excluding `backend/.venv`, `frontend/node_modules`, `frontend/dist`, `graphify-out`, and rebuild clean Graphify AST + add a small `graphify-out/query.py` script.
   - Adopt `.agents/rules/ponytail.md` + Ponytail skills and update parent `AGENTS.md` with the Source-of-Truth Hierarchy + pre-flight checks.
2. **Priority 2 (High Impact — Missing Browser Verification):**
   - Install `@playwright/test` + `playwright` in `frontend/` (reusing existing `%LOCALAPPDATA%\ms-playwright` Chromium binaries—verify or run `npx playwright install chromium`), add `frontend/tests/e2e_journeys.spec.ts` using programmatic Vite (`createServer`) for responsive viewports + Event/Hardware/Software/Admin flows + headless screenshots.
3. **Priority 3 (Operational Discipline & Design Guardrails):**
   - Author parent-adapted `.agents/skills/{feature-development,database-changes,debugging,production-check}/SKILL.md` + Taste UI design skills + `frontend/eslint.config.js` (`no-restricted-imports` against `@supabase/supabase-js`).
4. **Priority 4 (Optional / As Needed):**
   - `security-audit` skill folder for pre-launch pen/threat checks; `repomix.config.json` for external LLM context dumps.

---

## 14. Installation and Configuration References

### Exact Verified SaaS Versions & Packages
| Ecosystem | Package / Tool | SaaS Version | Notes for Parent (`F:\photo booth website`) |
|---|---|---|---|
| **npm (devDep)** | `@playwright/test` | `^1.63.0` (`playwright` CLI `1.65.2`) | Install inside `frontend/`: `npm install -D @playwright/test playwright` *(Suggested — verify React 19 / Vite 6 peer compat)* |
| **npm (devDep)** | `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks` | `^10.16.0`, `^8.74.0`, `^7.1.1` | Check `frontend/package.json` (currently uses Vite `^6.1.0`, TS `^5.7.3`) before installing compatible ESLint majors |
| **npm (devDep)** | `repomix` *(optional)* | `^1.19.0` | Or invoke zero-install via `npx repomix` |
| **Python (`graphify`)** | `graphifyy` (PyPI package name) | `0.9.119` (`venv_graphify`) / `0.9.48` (global) | Depends on `networkx` (`3.4.2`/`3.6.1`) & `tree-sitter` (`0.25.2`). **Already usable globally on this machine** — verify in parent shell before installing |
| **Python (`playwright`)** | `playwright` *(optional if TS Playwright used)* | `1.62.0` (`.venv`) / `1.61.0` (`venv`) | Only needed in `backend/.venv` if Python screenshot scripts are preferred over Node `tests/*.spec.ts` |
| **Environment Vars (Names Only)** | Parent: `VITE_API_BASE_URL`, `VITE_BRAND_NAME`, `VITE_SITE_URL`, `VITE_SAAS_APP_URL`, `VITE_SAAS_SIGNUP_URL`, `VITE_SAAS_LOGIN_URL`, `VITE_SAAS_DEMO_URL`, `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS`, `APP_ENV` | Active in parent repo | SaaS uses `SUPABASE_*`, `VITE_SUPABASE_*`, `RATE_LIMIT_PEPPER`, `TRUSTED_PROXY_INGRESS`, `VITE_PARENT_SITE_URL`. **Never cross-contaminate Supabase service keys into parent frontend.** |

---

## 15. Exact Commands and Verification Procedures

### A. Verified Working Commands in SaaS (`booth-masterpiece`)
```powershell
# Type safety & diff whitespace hygiene
npx tsc --noEmit
git diff --check

# Production SSR/Nitro bundle
npm run build

# Representative non-DB / isolated verification scripts
npx tsx scripts/test_public_website_and_enquiries.ts
npx tsx scripts/test_batch03_studio_branding.ts
npx tsx scripts/test_gallery_privacy_modes.ts

# E2E headless Chromium + programmatic Vite suite
npx tsx tests/e2e_cross_device_responsive.spec.ts

# Pack context for external AI review
npm run repomix
```

### B. Verified Existing Commands in Parent (`F:\photo booth website`)
```powershell
# Frontend (inside F:\photo booth website\frontend)
npx tsc --noEmit
npx vite build
npx vitest run

# Backend (inside F:\photo booth website\backend using .venv)
.\.venv\Scripts\pytest.exe -q
.\.venv\Scripts\ruff.exe check app tests
.\.venv\Scripts\mypy.exe app
```

### C. Suggested Commands for Parent CLI (Not Yet Tested in Parent — Validate After Setup)
```powershell
# 1. Clean Graphify rebuild excluding backend/.venv and node_modules (from F:\photo booth website)
# First add .graphifyignore containing: backend/.venv, frontend/node_modules, frontend/dist, graphify-out
python -c "import graphify; print(graphify.__file__)"
graphify . --no-viz   # or adapt SaaS run_graphify.py targeting frontend/src, backend/app, docs

# 2. Setup TypeScript Playwright in frontend/ (reuse cached Chromium if compatible)
cd frontend
npm install -D @playwright/test tsx
npx playwright install chromium   # if browser binary version mismatches cache
npx tsx tests/e2e_journeys.spec.ts
```

---

## 16. Risks, Limitations and Cautions

1. **Doc Staleness Risk:** SaaS `docs/DATABASE.md` and `docs/CURRENT_STATE.md` fell behind live migrations (`18` documented vs `47` SQL files in `migrations_saas/`). Parent CLI must keep `AGENTS.md` rule #1: **code & Alembic schema override Markdown when they disagree**.
2. **Graphify Scope Trap:** Already observed in `F:\photo booth website\graphify-out\GRAPH_REPORT.md` (`645` files dominated by venv/package symbols). Always exclude `.venv`, `node_modules`, and build artifacts before running Graphify, and treat Graphify as a **navigation aid**—always read actual source files before editing.
3. **Playwright Runner vs Programmatic Scripts:** SaaS `tests/*.spec.ts` files run under `npx tsx` with programmatic Vite (`createServer`), **not** `npx playwright test` (`test()` runner). Parent CLI should standardize on **one** clear convention (either `@playwright/test` `test()` + `webServer` OR programmatic Vite + `npx tsx`) so CI and scripts stay unambiguous.
4. **Windows PowerShell & Local MCP Pitfalls:**
   - Default shell on this workstation is Windows PowerShell 5.1 (`;` rather than `&&`, no POSIX `rm -rf`/`grep`).
   - `chrome-devtools-mcp` fails (`ENOENT DevToolsActivePort`) unless Chrome is actively running with remote debugging enabled; self-contained headless Playwright (`tests/*.spec.ts`) avoids this dependency completely.
5. **Credential & Privacy Hygiene:** Never replicate SaaS `.claude/settings.local.json` tokens or commit `.env` / `.env.vercel` secrets. Never invent legal entity names, phone numbers, addresses, pricing guarantees, or unverified event photography.
6. **Impeccable CLI Caveat:** SaaS `docs/TOOLING_AND_CODE_INTELLIGENCE.md` mentions `npx impeccable audit`, even though `impeccable` is not in SaaS `package.json`. Keep verified `DESIGN.md` guardrails and Taste skills without assuming `npx impeccable` exists.

---

## 17. Final Implementation Checklist for the Parent CLI

- [ ] **Inspect Parent `F:\photo booth website\graphify-out/`**: Add `.graphifyignore` (`backend/.venv`, `frontend/node_modules`, `frontend/dist`, `.pytest_cache`, `graphify-out`), rebuild AST graph cleanly (`< 100` real project files), and create a small `graphify-out/query.py` helper (`query_functions` / `trace_callers`).
- [ ] **Strengthen Parent `AGENTS.md`**: Add Source-of-Truth Hierarchy (Code & Alembic > Graphify > History > Docs), critical business separation invariants (`VITE_SAAS_*` only, IST booking exclusion, zero public PII), and Ponytail rules.
- [ ] **Adopt Ponytail**: Add `.agents/rules/ponytail.md` and `.agents/skills/ponytail/` (`ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`) adapted to respect Pydantic, CSRF, and Postgres booking integrity.
- [ ] **Add Parent Workflow Skills**: Create parent-tailored `.agents/skills/{feature-development,database-changes,debugging,production-check,ui-development}/SKILL.md` + design skills (`design-taste-frontend`, `high-end-visual-design`, `minimalist-ui`) aligned with `SHARED_BRAND_DESIGN_SYSTEM.md`.
- [ ] **Implement Minimal Playwright E2E + Screenshot Harness**: Install `@playwright/test` (+ Chromium if needed) in `frontend/` and create 1–2 high-signal suites verifying mobile/tablet/desktop viewports (`scrollWidth <= innerWidth`), Event Availability + Enquiry submission, Hardware specs + Quote submission, outbound SaaS CTA links, and Admin auth redirect + screenshots.
- [ ] **Harden Frontend Static Checks**: Add `frontend/eslint.config.js` with React Hooks + `no-restricted-imports` preventing `@supabase/supabase-js` or server secret leakage.
- [ ] **Add Lightweight Security-Audit Skill Reference**: Copy the guidance checklist (or scoped `security-audit` skill) and confirm `.gitignore` covers any audit run outputs and local agent settings files.
- [ ] **Verify Everything Before Reporting**: Run `npx tsc --noEmit`, `npx vite build`, `npx vitest run`, Playwright E2E, `.\.venv\Scripts\pytest.exe -q`, `.\.venv\Scripts\ruff.exe check app tests`, and `.\.venv\Scripts\mypy.exe app` with **zero failures**.
