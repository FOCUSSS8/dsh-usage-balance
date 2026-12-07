# Changelog

## 1.0.0 — 2026-12-07

- First public release.
- Header chip showing Session token usage and the DeepSeek account balance.
- Details sheet with context occupancy, per-Session token breakdown, and per-currency wallets.
- Balance polling is capped at once a minute while the tab is visible, refreshes on account changes, and keeps the last successful value with a stale marker when a read fails.
- Responsive header: labels hide before the token count does.
