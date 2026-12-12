# FranchiseVista portal: hand-off package

Open this folder in Claude Code and ask it to read `CLAUDE.md` first.

Suggested first prompt:

> Read CLAUDE.md, docs/PRODUCT_SPEC.md and docs/BUSINESS_RULES.md. Propose the project structure and confirm the open questions with me, then start with build steps 1 and 2: project setup with auth and row-level security, and the tested scoring and protection-date module ported from prototype/franchise_portal_prototype.html.

Phase 1 (live, static, WhatsApp-based) is in `site/`. The rest of this package describes the optional full product.

Contents:
- `site/`: the live phase 1 pages and upload instructions
- `CLAUDE.md`: context, hard requirements, conventions, open questions
- `docs/PRODUCT_SPEC.md`: product, roles, flows, data model, build order
- `docs/BUSINESS_RULES.md`: lead definitions, scoring, commercial terms
- `prototype/`: the two working single-file prototypes
