@AGENTS.md

# Knowledge Bucks

A life-simulation game that teaches children aged 10 to 12 how money works. Read `docs/PLAN.md` before planning new features, `ARCHITECTURE.md` before touching accounts, saving or folders, and `README.md` for commands and folders.

- Commits and pull requests are authored by the repository owner only. Never add Claude as an author, co-author or contributor.
- After any change: `npm test`. After a price, event or job change: also `npm run balance`. After a crop change: also `npm run garden`.
- Use Node 22 (`nvm use`). The tests and scripts run TypeScript directly.
- Before calling work done: `npm run lint` and `npm run test:browser`, which also builds.
- Check new screens at 390 px wide first. Most players are on phones.
