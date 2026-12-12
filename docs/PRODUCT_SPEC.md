# Product spec

## Goal
A hosted, multi-brand franchise enquiry and screening service. Prospects submit once. FranchiseVista reviews and shares valid leads. Each brand's team reviews only its own leads and records decisions. Every step is time-stamped so lead protection and duplicate disputes can be settled on evidence.

Business target the product supports: 6 franchise closures a month across four brands (about 100 valid leads a month).

## Users and roles
| Role | Can do |
|---|---|
| Prospect | Fill the enquiry form for one brand via a link. No account. |
| FranchiseVista admin | Everything: manage brands and config, see all leads, edit status, share to brands, reports. |
| FranchiseVista agent | Work leads (call notes, status) but not brand config or user management. |
| Brand user | See only leads shared with their brand. Record checklist, decision, comments. Acknowledge duplicates. |

## Prospect flow
1. Link such as `/apply/<brand-slug>` (or `?src=` for source tracking: meta, google, portal, referral, whatsapp, expo). Page shows generic wording only. No brand name.
2. Four steps as in the prototype: about you, investment, readiness, consent and submit. Brand-specific question sets come from configuration.
3. Phone verified by OTP before submission is accepted.
4. Thank-you screen. Confirmation by WhatsApp or SMS. No score shown to the prospect.
5. Consent text is stored with timestamp, version and IP. Deletion request path linked from the page.

## FranchiseVista inbox
- List with filters: brand, status, source, date, duplicate flag, score.
- Lead detail: answers, score breakdown, call notes, status history, audit log.
- Duplicate detection by normalised phone number across all brands; show as a flag, never auto-merge.
- Actions: mark valid / hold / not a fit, assign agent, share to brand (writes share timestamp, computes protection expiry and duplicate-window close date, notifies the brand), mark acknowledged on a brand's behalf with a reason.
- Reports: leads by source and brand, valid rate, share to acknowledgement time, protected leads expiring in the next 30 days, closures and success fees owed per brand, cost per valid lead (spend entered manually per source).
- Exports: CSV.

## Brand workspace
- Login per user, scoped to a brand. Server-side row-level security.
- List of shared leads with auto fit label, candidate answers, checklist (identity, funds, location, background, meeting held), decision, comments.
- "Already in our records" must be possible within the 2-working-day window and is logged with a timestamp.
- Notifications (email, optional WhatsApp) on new shared leads and a reminder before the window closes.
- Brand can see its own decision history and protection dates.

## Brand configuration (admin-editable, no code change to add a brand)
- Name (internal), slug, status.
- Formats list, minimum investment band, investment bands, territories (cities open).
- Question set and which answers contribute points, plus pass mark.
- Success-fee model (percentage with minimum, flat, token plus percentage) for reporting.
- Protection months (default 8), duplicate window working days (default 2).
- Contacts and notification channels.
- Public label strings shown to prospects (generic wording).

## Data model (suggested)
- `brands`, `brand_configs` (versioned)
- `leads` (id, brand_id, source, name, phone_e164, city, answers jsonb, score, auto_status, status, assigned_to, created_at)
- `lead_events` (append-only: status changes, shares, acknowledgements, notes, with actor and time)
- `consents` (lead_id, text_version, accepted_at, ip)
- `shares` (lead_id, brand_id, shared_at, protection_until, window_closes_at, acknowledged_at, ack_type)
- `brand_reviews` (lead_id, brand_id, checks jsonb, decision, comment, decided_at, decided_by)
- `users`, `memberships` (user, role, brand_id nullable)
- `closures` (lead_id, franchise_fee, success_fee, status, dates) for reporting

## Suggested stack
Next.js (TypeScript) on Vercel or Netlify with Supabase (Postgres, auth, row-level security), or an equivalent you prefer. OTP through a provider chosen with the owner (for example MSG91 or Twilio). Email through Resend or similar. Keep all business rules in a separate, unit-tested package.

## Build order
1. Project setup, auth, roles, brand and config tables, row-level security tests.
2. Scoring and protection-date module with unit tests (port from the prototype, including weekend skipping and month addition edge cases such as 31 August plus 8 months).
3. Prospect form per brand with OTP and consent.
4. FranchiseVista inbox with sharing and audit log.
5. Brand workspace and notifications.
6. Reports and CSV export.
7. Hardening: rate limiting, spam protection on the public form, backups, privacy page, data deletion tooling.

## Acceptance criteria (examples)
- A brand user can never read, by UI or API, a lead shared with a different brand. Tested.
- A lead cannot be shared before it is Valid and consented.
- Protection expiry equals share date plus 8 months; window close equals share date plus 2 working days. Tested with weekend and month-end cases.
- No brand name appears in any prospect-facing page, URL slug, page title or message.
- Submitting the same phone twice raises a duplicate flag and does not overwrite the first record.
- All status changes appear in the lead's event log with actor and timestamp.

## Known gaps in the prototypes
- Prototype portal stores data in a Claude-only database and needs a login to see the inbox. Prospects cannot submit directly; they send a coded message on WhatsApp which an admin pastes in (format `FV1:` plus URL-safe base64 of a JSON object with fields v, t, name, phone, city, format, budget, funds, timeline, experience, space, notes). The new product replaces this with direct submission, but keep an import path for legacy codes if useful.
- Phone numbers are format-checked only. OTP is not implemented.
- Brand tool keeps data per browser, not shared across a team.
- Only one question set exists (based on one brand's figures).
- No holiday calendar, billing or closure tracking.
