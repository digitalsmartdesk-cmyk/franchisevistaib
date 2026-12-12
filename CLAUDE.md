# FranchiseVista Franchise Onboarding and Screening Portal

Read this file first, then `docs/PRODUCT_SPEC.md` and the private `BUSINESS_RULES.md` (kept outside this repo; see the confidentiality note at the end of this file).

## Phase 1 is live and deliberately simple (owner's decision, 13 Dec 2026)
`site/` holds the version that goes live first. It has no backend. Per brand there are three pages, all under `https://franchisevista-partners.growthoriginator.in`:
- `/<brand>/`: one landing page with two boxes. Brand staff only need this one link.
- `/enquiry/<code>/`: enquiry form (the address uses a random per-brand code from `site/assets/brands.js`, not the brand name), filled by a prospect or by brand staff on a prospect's behalf. It always sends the result by WhatsApp to the FranchiseVista number (one tap, `wa.me` link). No other destination.
- `/screening/<brand>/`: brand staff paste the WhatsApp message(s), review, tick checks, record a decision and send it back to the FranchiseVista number by WhatsApp. Data stays in that browser only, kept separately per brand, with copy and restore backup. An enquiry for a different brand is rejected.
Brand details (formats, investment bands, minimum) live in `site/assets/brands.js`; `site/build.py` regenerates the page folders. Only Samocha's figures are confirmed; the other three brands contain TODO placeholders.
Accepted limits for now: data lives on one device; reporting and duplicate checks are manual; the coded `FV1:` line can be edited by the sender (leave as is).
Do not rebuild or replace phase 1. Everything below describes the optional later product, built only if brands start paying for the service. Keep phase 1 working and its `FV1:` message format compatible in the meantime.

## What this is
FranchiseVista (Growth Originator, Mumbai) generates and qualifies franchise investor leads for brands and closes deals for a success fee. This project turns two working prototypes into a real multi-brand web product that FranchiseVista can offer to brands as a value-added service:

1. A **prospect form** that screens franchise enquirers automatically.
2. A **FranchiseVista lead inbox** (internal).
3. A **brand screening workspace** where each brand's team reviews only its own shared leads and records decisions.

## Domain (decided by the owner)
- Production URL: `https://franchisevista-partners.growthoriginator.in`. The main marketing site is separate (`https://franchisevista.growthoriginator.in/`); do not mix the two apps, cookies or auth.
- Brand staff pages (`/<brand>/`, `/screening/<brand>/`) use the brand slug. The prospect-facing enquiry link uses a random code so the brand name is not in the address. Page wording on the prospect form stays generic. The brand name does appear in the WhatsApp message text, which is needed for routing.
- The owner configures DNS and hosting; give them the exact DNS record and settings needed.

## Where things are
- `prototype/franchise_portal_prototype.html`: single-file prototype of the prospect form (4 steps) and the lead inbox (`#admin`). It stores data through a Claude-artifact-only database (`claude.use("db")`). That part cannot be reused; the UI, copy, scoring and date logic can.
- `prototype/brand_screening_tool_prototype.html`: single-file brand-side tool that keeps data in `localStorage`. Reuse its checklist, decision values and reply format.
- `docs/PRODUCT_SPEC.md`: what to build, data model, flows, build order, acceptance criteria.
- `BUSINESS_RULES.md` (private, not in this repo): lead definitions, protection rules, scoring, per-brand commercial terms.

## Hard requirements (from the owner)
- **Keep brand names out of the prospect-facing page design** (headings, copy). Use generic wording such as "franchise enquiry", "takeaway outlet". One brand has a written ruling against brand-name use in recruitment creatives. The owner has accepted the brand slug in URLs and in the WhatsApp message for routing. Do not add brand names to ad-facing or marketing copy.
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
2. Exact formats, minimum investment and territories for Barista, Sanjivani and Kaka's (only Samocha's figures are in the prototype).
3. Whether brands pay for this service, and how (affects billing scope).

## A note on confidentiality
This repository is public on GitHub. Brand names and the generic per-brand figures used in `site/assets/brands.js` (investment bands, formats) are fine here, since they already appear on the live, public site. What is **not** committed here is `BUSINESS_RULES.md`: success-fee percentages, royalty amounts, franchise-fee figures from brand documents, and the owner's direct contact details. That file is kept privately outside this repo. When updating it, keep it out of version control and do not copy its commercial figures or contact details into any file that lives in this repo.
