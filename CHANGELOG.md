# Changelog

## 1.1.1 — 2026-12-07

- Fix `formatCount` rounding up to `1000k` just below a million; it now reads `1.00M`.
- Format negative wallet amounts by truncating to cents like positive ones, and group digits with a fixed locale so a non-English browser cannot change the separator.
- Report the Session total only when every counter arrived as a number, instead of showing a partial sum.
- Build the stylesheet element once per mount instead of on every render.
- CI: pin both actions by commit, cancel superseded runs, cap the job at 5 minutes, and check JavaScript syntax before the structural check.
- Add `npm run validate` / `npm run pack:check`, a `.gitattributes` line-ending policy, and a check that the newest CHANGELOG entry matches the manifest version.

## 1.1.0 — 2026-12-07

- Plugin details page: `locale/*.json` now declare `meta.detail`, backed by `docs/DETAIL.md`, `docs/DETAIL.zh.md`, and one shared text-free `docs/preview.svg` (640×300).
- CI: `.github/workflows/validate.yml` runs `scripts/validate.mjs` and `npm pack --dry-run` on Node 22 against pushes and pull requests to `main`.
- `package.json` ships `docs/` so a published tarball keeps its details page.
- README links the CI badge and documents the layout and development commands.

## 1.0.0 — 2026-12-07

- First public release.
- Header chip showing Session token usage and the DeepSeek account balance.
- Details sheet with context occupancy, per-Session token breakdown, and per-currency wallets.
- Balance polling is capped at once a minute while the tab is visible, refreshes on account changes, and keeps the last successful value with a stale marker when a read fails.
- Responsive header: labels hide before the token count does.
