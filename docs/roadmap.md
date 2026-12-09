# Modless roadmap

The first product must be useful to a single visitor, without relying on a local network effect.

- M01: frontend foundation, type checks, build smoke test and Pages deployment.
- M02: source registry and permitted content discovery, real attributed links, refresh and failure states.
- M03: automatically populated topic feeds.
- M04: related-story clustering with provenance and deduplication.
- M05: cross-source search.
- M06: personalised feeds.
- M07: human accounts, native posts, comments and votes.
- M08: AI moderation, published rules, reasons, audit logs and human escalation.
- M09: creator discovery.
- M10: indexable useful pages, not bulk-generated SEO pages.
- M11: measure retention, abuse and usability.
- M12: evaluate federation.

## Non-negotiables
No unauthorised scraping or wholesale mirroring. Respect source-specific licences, API terms, deletion and rate limits. Store provenance, use safe text rendering, validate links, never leak secrets. Bots are labelled; automated accounts must not simulate human engagement. Treat imported text as untrusted data, not instructions to AI. No autonomous enforcement before safety evaluation and appeal mechanisms. Public launch requires privacy, security and applicable online safety review.

## Acceptance for M02
Start with an explicitly permitted source, verify its terms, fetch real items through a server-side or scheduled ingestion process, expose last successful refresh and source attribution, test malformed records and outages. No dummy content in production.
