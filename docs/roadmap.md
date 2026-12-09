# Modless roadmap

The first product must be useful to a single visitor, without relying on a local network effect.

- M01: frontend foundation, type checks, build smoke test and Pages deployment.
- M02: source registry and permitted content discovery, real attributed links, refresh and failure states.
- M03: automatically populated topic feeds.
- M04A: internal discussion pages and stable shareable URLs; temporary retained metadata index.
- M04B: related-story clustering with provenance and deduplication.
- M05: database and user authentication; migrate story IDs and durable discussion records.
- M06: persistent threaded comments and voting.
- M07: native user-created posts.
- M08: AI moderation, published rules and human escalation.
- M09: transparent moderation decisions and appeals.
- M10: search, personalised feeds, creator discovery and useful indexable pages.
- M11: measure retention, abuse and usability.
- M12: evaluate federation.

## Non-negotiables
No unauthorised scraping or wholesale mirroring. Respect source-specific licences, API terms, deletion and rate limits. Store provenance, use safe text rendering, validate links, never leak secrets. Bots are labelled; automated accounts must not simulate human engagement. Treat imported text as untrusted data, not instructions to AI. No autonomous enforcement before safety evaluation and appeal mechanisms. Public launch requires privacy, security and applicable online safety review.

## Acceptance for M02
Start with an explicitly permitted source, verify its terms, fetch real items through a server-side or scheduled ingestion process, expose last successful refresh and source attribution, test malformed records and outages. No dummy content in production.
