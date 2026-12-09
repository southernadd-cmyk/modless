# Modless

Human conversations. Artificial moderation.

A discovery platform for attributed links and real discussions. M04A adds internal discussion pages and a temporary retained metadata archive, alongside six topic communities and six source adapters; accounts, local voting, comments and AI moderation are not active.

## Development
Node.js 22.12+.
```sh
npm install
npm run dev
npm run check
npm run feed:refresh
npm run preview
```
The refresh command writes dist/feed.json after building. Development uses an empty source stub; production refreshes with GitHub Actions. Dependency lockfile still outstanding. No frontend secrets.

[Roadmap](docs/roadmap.md) · [Source registry](docs/sources.md)

[Discussion URL and retention design](docs/discussions.md)
