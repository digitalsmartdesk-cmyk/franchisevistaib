# FranchiseVista Franchise Onboarding and Screening Portal

Read this file first, then `docs/PRODUCT_SPEC.md` and `docs/BUSINESS_RULES.md`.

## Phase 1 is live and deliberately simple (owner's decision, 13 Dec 2026)
`site/` holds the version that goes live first. It has no backend:
1. `site/index.html`: enquiry form. Filled by a prospect or by brand staff on a prospect's behalf. It always sends the result by WhatsApp to the FranchiseVista number (one tap, using a `wa.me` link). No other destination.
2. `site/screening/index.html`: brand staff paste the WhatsApp message(s), review, tick checks, record a decision and send it back to the FranchiseVista number by WhatsApp. Data is kept only in that browser (accepted), with copy and restore backup.
Accepted limits for now: data lives on one device; reporting and duplicate checks are manual; the coded `FV1:` line can be edited by the sender (leave as is).
Do not rebuild or replace phase 1. Everything below describes the optional later product, built only if brands start paying for the service. Keep the phase 1 pages working and compatible (same `FV1:` format) in the meantime.

## What this is
FranchiseVista (Growth Originator, Mumbai) generates and qualifies franchise investor leads for brands and closes deals for a success fee. This project turns two working prototypes into a real multi-brand web product that FranchiseVista can offer to brands as a value-added service:

1. A **prospect form** that screens franchise enquirers automatically.
2. A **FranchiseVista lead inbox** (internal).
3. A **brand screening workspace** where each brand's team reviews only its own shared leads and records decisions.

## Domain and routes (decided by the owner)
- Production URL: `https://franchisevista-partners.growthoriginator.in`
- The main FranchiseVista marketing site is separate, at `https://franchisevista.growthoriginator.in/`. Do not mix the two apps, cookies or auth.
- Prospect form: `/apply/<campaign-code>` with a short random code, never a brand name. Source tracking with `?src=meta|google|portal|referral|whatsapp|expo`.
- FranchiseVista team: `/admin`. Brand teams: `/brand` (login, scoped to their own brand).
- No brand name in any URL, slug, page title or message that a prospect can see.
- The owner configures DNS and hosting; give them the exact DNS record and environment variables needed.

## Where things are
- `prototype/franchise_portal_prototype.html`: single-file prototype of the prospect form (4 steps) and the lead inbox (`#admin`). It stores data through a Claude-artifact-only database (`claude.use("db")`). That part cannot be reused; the UI, copy, scoring and date logic can.
- `prototype/brand_screening_tool_prototype.html`: single-file brand-side tool that keeps data in `localStorage`. Reuse its checklist, decision values and reply format.
- `docs/PRODUCT_SPEC.md`: what to build, data model, flows, build order, acceptance criteria.
- `docs/BUSINESS_RULES.md`: lead definitions, protection rules, scoring, per-brand commercial terms.

## Hard requirements (from the owner)
- **No brand name appears anywhere in the public or prospect-facing design.** Brands are shown to prospects only as generic wording (for example "franchise enquiry", "takeaway outlet", "café outlet"). One brand has a written ruling against brand-name use in recruitment creatives, and the owner wants this applied to all brands. Brand names may appear in the logged-in FranchiseVista and brand workspaces.
- A brand's team must only ever see its own brand's leads. Enforce this on the server, never only in the UI.
- Never share a lead with a brand before it is screened valid and the prospect has consented to sharing.
- No income or return promises anywhere in copy.
- Indian users: DPDP Act 2023 style consent, purpose limitation, deletion on request. Indian phone numbers, rupee amounts in lakh, dates shown like "13 Dec 2026". Timezone Asia/Kolkata.

## Conventions
- Keep the visual style from the prototypes: navy `#0B2D5B`, deep navy `#071D3C`, amber `#D9850F`, gold `#F2A71B`, cream `#FFF3D9`, light background `#F6F8FC`. Font stack: Segoe UI, system-ui.
- Mobile first. Most prospects arrive from WhatsApp or Meta ads on a phone.
- Scoring and protection dates must live in one tested module with unit tests, because money and disputes depend on them.
- Do not hard-code brand thresholds. They are configuration (see spec, `brand_config`).
- Ask the owner before choosing paid third-party services.

## Open questions for the owner
1. SMS or WhatsApp OTP provider preference.
2. Exact formats, minimum investment and territories for the other three brands (only one brand's figures are in the prototype).
3. Whether brands pay for this service, and how (affects billing scope).

## A note on confidentiality
This repository is public on GitHub. `docs/BUSINESS_RULES.md` (brand names, success-fee terms, owner contact details) has been removed from version control for that reason and is kept privately outside this repo. Do not add brand names, fee percentages, or contact details back into any file here; keep them in the private copy instead.
