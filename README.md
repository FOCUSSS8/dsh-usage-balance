# dsh-plugin-usage-balance

[![validate](https://github.com/FOCUSSS8/dsh-usage-balance/actions/workflows/validate.yml/badge.svg)](https://github.com/FOCUSSS8/dsh-usage-balance/actions/workflows/validate.yml)

A live readout of token usage and account balance in the DeepSeek Harness Web conversation header.

```
Tokens 12.4k · Balance ¥12.34
```

## What it does

`dsh-plugin-usage-balance` adds one chip to the conversation header's right side, beside the existing utilities. It shows two numbers:

- **Tokens** — total tokens the Session has consumed so far (uncached input + cache read + cache write + output).
- **Balance** — your DeepSeek platform credit wallet.

Click the chip for a details sheet with:

- **Context** — projected context tokens and the route's context window as a bar, the latest request prompt size, and the warning colour once occupancy passes 85%.
- **This session** — uncached input, cache read, cache write, output, and total tokens over the durable session log.
- **Account balance** — credit and bonus wallets per currency, formatted with the platform's two-decimal display rules.

The chip reads the balance once when a Session's header mounts, at most once a minute afterwards while the tab is visible, and whenever the account settings plugin publishes an account change. Refresh inside the sheet forces a read. A failed refresh keeps the last successful numbers and marks them stale instead of blanking them.

## Install

`dsh plugin` forwards its arguments to pnpm inside the profile directory, so either a git spec or a local checkout works:

```sh
# from GitHub over HTTPS
dsh plugin --profile web add github:FOCUSSS8/dsh-usage-balance

# from GitHub over SSH
dsh plugin --profile web add "git+ssh://git@github.com/FOCUSSS8/dsh-usage-balance.git"

# from a local checkout
dsh plugin --profile web add /path/to/dsh-usage-balance
```

Replace `web` with your profile name if you run another one. Adding the dependency installs the files; the bundle still has to be enabled once under **Settings → Plugins** (its row is `dsh-plugin-usage-balance`), after which the chip appears in the conversation header. A published npm release installs with the same command using the bare package name.

To check the install took effect, the header utilities slot should list an occupant with registration id `usage-balance`.

## Requirements

- A DeepSeek Harness Web profile (this plugin contributes a client module and has no Host-side behaviour).
- `@deepseek-ai/dsh-client-ui-conversation` for the header slot and `@deepseek-ai/dsh-token-meter` for the projections — both ship with the Web bundle.
- A signed-in DeepSeek account for the balance segment; the token segment works without one.

## Where the numbers come from

- Token figures read the `tokenUsage` and `contextPressure` session projections registered by `@deepseek-ai/dsh-token-meter`. Figures marked with `~` are harness estimates anchored on provider-reported usage; a provider bill may differ, and the fixed heuristic underprices CJK text and large tool schemas.
- Balance reads the `account` Remote namespace (`getBalance`) with the client metadata supplied by the account settings plugin (`ctx.get('accountUi')`). No credential reaches this plugin and nothing is persisted outside the browser session.

## Placement and limits

- The chip renders only inside a Session: the header utilities slot has no Session-free instance.
- Balance needs a signed-in DeepSeek account; otherwise the chip shows `—` and the sheet reports the state.
- Signed-out, unreachable, or access-restricted profiles show a status message instead of a balance; token figures keep working.
- In a narrow header the labels hide first, then the balance segment, so the token count survives; the sheet always lists every wallet.

## Layout

| File | Role |
| --- | --- |
| `index.js` | Host half. Intentionally empty: the bundle exists to load the client module. |
| `client.js` | Client half. Registers the header chip, the details sheet, and the locale dictionaries. |
| `cordis.patch.yml` | Bundle patch that inserts the bundle row into the profile. |
| `locale/*.json` | Display strings and the plugin-details entries (`meta.detail`). |
| `docs/` | Plugin details page: `DETAIL.md`, `DETAIL.zh.md`, and the shared `preview.svg` feature image. |
| `icon.svg` | Plugin icon. |
| `scripts/validate.mjs` | Dependency-free structural check (manifest, files, detail image rules). |
| `.github/workflows/validate.yml` | CI: runs the check and `npm pack --dry-run` on Node 22. |

Styling uses only public theme tokens (`--dsw-alias-*`, `--dsw-radius-*`, `--dsh-content-font-size-*`), so light and dark themes both work without overrides.

## Development

The plugin is a plain ESM pair with no build step and no dependencies:

```sh
npm run validate   # manifest, files, locales, detail image constraints, CHANGELOG version
npm run pack:check # which files a publish would ship
```

Both run on Node 22 in CI (`.github/workflows/validate.yml`), together with a syntax check of every script.

`docs/preview.svg` is the image on the plugin details page: 640×300, text-free, and self-contained, so one file serves every language. Change it there and both `DETAIL.md` files pick it up.

## Uninstall

Disable or remove the bundle in **Plugins**; the chip disappears immediately and no stored data remains.

## License

MIT — see [LICENSE](LICENSE).
