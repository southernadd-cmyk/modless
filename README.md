# Modless

**Human conversations. Artificial moderation.**

Modless aims to make useful discussions discoverable across the web, even before a local community exists. Imported links must be attributed and permitted; votes, comments and users must never be fabricated.

## Development
Node.js 22.12+.
```sh
npm install
npm run dev
npm run check
```
GitHub Actions checks pull requests and deploys successful main builds to GitHub Pages. No API keys belong in the frontend. The initial dependency lockfile still needs to be generated and committed after a successful registry installation.

## Status
M01: static frontend foundation; no live feeds, accounts, voting, search or AI moderation yet. See [roadmap](docs/roadmap.md).
