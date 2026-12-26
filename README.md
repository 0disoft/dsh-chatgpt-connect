# DSH ChatGPT Connect

Connect a ChatGPT account to [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH) per profile, with browser OAuth sign-in, automatic model discovery, streamed responses, tool calls, image attachments, and an optional Advisor Mode.

[한국어](docs/ko.md) · [简体中文](docs/zh-Hans.md) · [हिन्दी](docs/hi.md) · [Español](docs/es.md) · [Français](docs/fr.md) · [Compatibility](docs/compatibility.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

Current release: `v0.51.0` (`@0disoft/dsh-chatgpt-connect`, MIT). Not affiliated with OpenAI or DeepSeek.

## Features

- **Per-profile accounts** — Register one or more ChatGPT accounts (`default` or named IDs) with browser OAuth sign-in and OS keyring storage.
- **Model discovery and presets** — Sync visible models on demand or via the 6-hour cache. Star models for the chat picker, filter by capability, save up to 32 presets, override context limits and reasoning effort, and run synthetic text/tool checks.
- **Stateless streaming and tools** — Send stateless SSE requests to the OpenAI Responses endpoint with full conversation replay, developer `additional_tools`, and support for both Harness native and PTC (`run_code`) modes.
- **Image attachments** — Send inline PNG, JPEG, or WebP images to models that declare `image` input support.
- **Advisor Mode** — Optionally pair a main model with one or two read-only reviewers (including external Harness providers) for plan, diagnosis, post-edit, and `/advise` reviews with daily limits and review history.
- **Local usage and backup** — Track 30-day UTC request/token aggregates, latency metrics, and warn-only budget thresholds in local SQLite. Export JSON/CSV usage and back up or restore settings with preview and undo.
- **Localized UI and CLI** — English, Korean, Simplified Chinese, Hindi, Spanish, and French (`en`, `ko`, `zh-Hans`, `hi`, `es`, `fr`).

## Requirements and compatibility

- **Node.js** `>=22.18` (CI runs Node 24 and 26)
- **OS keyring** — Unlocked Secret Service (Linux), Credential Manager (Windows), or Keychain (macOS)
- **DeepSeek Harness** `>=0.2.2-rc.5`

| Status | DSH versions | Notes |
| --- | --- | --- |
| Verified | `0.2.2-rc.5` | Tested locally on Ubuntu and in CI |
| Experimental | `0.3.0-alpha.1`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.4` | Subject to upstream API changes |
| Unverified | Other `>=0.2.2-rc.5` | Eligible to install; checked against required runtime APIs |

Check compatibility offline or against the installed host:

```sh
dsh-chatgpt-connect compatibility
dsh-chatgpt-connect compatibility 0.3.0-rc.4
```

Automated verification uses simulated OpenAI endpoints. Live Business sign-in and account-specific model access depend on your workspace policy and remain unverified. On Windows, sign-in and plan approval were checked manually with DSH `0.3.0-rc.4`. See [docs/compatibility.md](docs/compatibility.md) for platform status and recovery codes.

## Install

**Before upgrading from 0.46.4** — Close all Harness profiles and keep a separate copy of `preferences.sqlite` and any matching `-wal` and `-shm` files. Opening this release upgrades schema 5 to 6. Version 0.46.4 cannot open schema 6. For rollback, preserve newer data separately and use the pre-upgrade copy. Settings exports omit review history.

The npm package name is **`@0disoft/dsh-chatgpt-connect`** (the unscoped package belongs to a different project). Start with a separate Harness profile if testing.

### Plugin market

1. Enable **Plugins → Experimental plugins → Custom plugin indexes** in Harness.
2. Open **Discover → Add index source** and add:

   ```text
   https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json
   ```

3. Select **ChatGPT Connect**, review the pinned Git revision, and install.

### Release archive

Download the tarball and `SHA256SUMS` from [GitHub Releases](https://github.com/0disoft/dsh-chatgpt-connect/releases) and keep both in a permanent directory.

Linux:

```sh
sha256sum -c SHA256SUMS
dsh plugin --profile web add "$PWD/0disoft-dsh-chatgpt-connect-0.51.0.tgz"
```

Windows (PowerShell):

```powershell
Get-FileHash .\0disoft-dsh-chatgpt-connect-0.51.0.tgz -Algorithm SHA256
dsh.cmd plugin --profile demo add "$PWD\0disoft-dsh-chatgpt-connect-0.51.0.tgz"
```

### Quick start

1. Restart the target profile.
2. Open **Settings → ChatGPT**, complete browser sign-in, and click **Sync models**.
3. Star the models you want to use, then select them under **ChatGPT Connect** in chat.

This plugin registers its own `chatgpt-connect` route and leaves the built-in `openai-codex` route untouched.

To uninstall, forget the account in settings first if you want to remove local credentials, then run:

```sh
dsh plugin --profile web remove @0disoft/dsh-chatgpt-connect
```

## Usage

### Multiple accounts per profile

By default, profiles use the `default` registration. To add another account, open **Settings → ChatGPT → Add or switch accounts**, enter a non-sensitive local ID (`1–48` lowercase letters, digits, or hyphens starting with a letter), and complete consent. Use **Switch** to point the current profile at that registration, **Edit alias** to rename it, **Sign in again** to reauthenticate, or **Remove** to forget it across profiles sharing that ID.

You can also assign a profile account manually in its `cordis.patch.yml`:

```yaml
- id: chatgpt-connect
  config:
    mode: profile
    accountId: work
```

Restart the profile and sign in under **Settings → ChatGPT**. The local ID does not choose a workspace on the OpenAI consent screen. Start a new chat when switching workspaces so prior conversation history is not sent to a different account.

Only starred models appear in the chat picker. Settings still lists all discovered models, with favorites and up to five recent models first.

### Model settings, checks, and presets

Under **Settings → ChatGPT**, expand **Model settings** for any model to cap its effective context window or pick a supported reasoning effort (**Reset** restores catalog defaults). Explicit turn-level effort takes precedence.

- **Connection checks** — **Test response** sends 1 synthetic request. **Test tool call** sends up to 2 requests to verify a simulated function call without executing code. Results are shared between the web panel and CLI and are invalidated when the session, advertised capabilities, effective settings, or DSH version change.
- **Presets** — Save up to 32 named presets per registration with optional descriptions (up to 160 characters), task requirements, and context/effort defaults. Applying a preset updates model defaults and test selection without changing the active chat model.
- **Comparison and suggestions** — Filter by image support, minimum context, or observed results, compare the last two distinct catalogs, run batch checks sequentially, and inspect task-based suggestions (`Fast response`, `Long coding sessions`, `Image analysis`, `Reliability first`, `Large context`) over the selected usage period.

### Screenshots

Models that explicitly declare `image` in `input_modalities` accept inline PNG, JPEG, or WebP attachments. Local request limits:

| Limit | Value |
| --- | --- |
| Image occurrences per request | 8 |
| Combined base64 size | 16 MiB |
| Per-variant size before base64 | 4 MiB |
| Longest side | 2048 px |

The context meter estimates 1 token per 32 × 32 px patch; server-reported usage is authoritative. Harness may offload older images when combined limits are exceeded. Image generation and separate file uploads are not supported.

### Advisor Mode

Advisor Mode lets a main agent request read-only engineering reviews before planning, implementing, or finishing work. It is **Off** by default and applies to all profiles sharing the active registration.

**Setup**

1. Select a main model in chat (by default, the built-in DeepSeek Account or official API routes; optional `allMainProviders` setting allows other providers).
2. Star reviewer model(s) in **Settings → ChatGPT** (or pick an external Harness provider model if configured).
3. Enable **Advisor Mode** from the composer model menu or **Settings → ChatGPT → Advisor Mode**.

For a Command Code main model, enable other main providers in review settings. Self-review is blocked when both provider and model ID match. The menu checks eligibility without inference and defers missing selection details to runtime.

Run diagnostics to see the latest observed review stage within 30 minutes. If no invocation was observed, inspect the Harness execution trace. The temporary file check runs in the plugin process and cannot establish PTC worker health.

**Behavior**

- Before calling `request_advice`, the main agent may run read-only inspection and research tools (`read`, `read_image`, `glob`, `grep`, `web_search`, `web_fetch`, `context7_search`, `context7_get_docs`) under normal Harness permissions.
- Design, planning, and implementation requests require a review before edits, shell commands, or delegation. If the agent tries to end a required stage without calling the advisor, it receives up to two reminders before the turn stops with an error.
- On hosts with a conversation input dock, live progress and expandable feedback by stage appear above the composer. This view stays in memory for the current turn (up to 30 minutes, 32 sessions) and can be dismissed or hidden under **Settings → ChatGPT → Advisor Mode → Show review status in chat**.
- Each review sends reviewer instructions and a main-model summary (up to 8,000 characters) without automatically attaching files, diffs, or logs. Reviewers receive no tools. Only enable Advisor Mode for work you are permitted to share.

**Trigger modes** (under **Advisor budget and usage**)

- **Design and implementation** (default) — Reviews designs and implementation tasks even when no files change.
- **Smart** — Skips short text-only routine edits (e.g., typos, font size, button color) using local keyword rules in 6 languages.
- **Manual only** — Runs reviews only when `/advise` is used.

**`/advise` command**

```text
/advise [dual] [balanced|architect|reviewer|performance|devil] [question]
```

Examples:

- `/advise`
- `/advise What am I missing?`
- `/advise architect Check module boundaries`
- `/advise dual devil Challenge this migration plan`

`/advise` queues a read-only turn to gather context, call the advisor(s), and report feedback without editing files or running shell commands. Focus presets: `balanced` (default), `architect`, `reviewer`, `performance`, and `devil`.

**Follow-ups, dual review, budgets, and history**

The dock shows edit-tool success and unconfirmed changes for the current turn. Only the submitted summary and excerpts are reviewed. To request more feedback, use `/advise` with a sanitized summary. No files are collected automatically.

- **Optional follow-ups** (off by default; require **Attempts per turn** set to `2` for one option or `3` for both):
  - **Review changes before finishing** — Triggers after qualifying file-edit tool calls (`write`, `edit`, `apply_patch`, modifying `str_replace_editor`, etc.). Shell-only and delegated edits are not detected.
  - **Ask after two matching failures** — Requests diagnosis once after consecutive matching tool or shell failures.
- **Dual Advisor Mode** — Configure a secondary reviewer with mode `always`, `conditional` (complex prompts, diagnosis, or `/advise dual`), or `manual` (`/advise dual` only). Both reviewers run in parallel with 70% of the configured reply word budget (minimum 100 words) and independent Review IDs.
- **Limits and failure policy** — Set 1–3 attempts per turn, daily request limit, and daily token limit (0 = unlimited, reset at `00:00 UTC`, shared across profiles using the registration). The default is **Stop the task**. Choose **Continue with the main model only** to proceed without feedback if the review fails or a limit is reached.
- **Review preview** — Check the remaining daily allowance before saving. Enter only the plan length for a local token estimate. A single review uses one request. A dual review uses up to two requests in one turn attempt. With one request left, only the primary can run. The runtime checks again when it reserves each request. General usage alerts are separate from these limits.
  - For manual or conditional dual reviews, compare both estimates. Each dual reply uses a smaller word budget. A one-slot limit can leave only the primary reviewer on that budget. Neither estimate represents a bill or an account balance.
- **Review history** — New records and exports separate identical main model names by provider. Earlier records appear under an unknown provider. Shows the latest 30 attempts in the last 30 UTC days with metadata (model IDs, stage, focus, timestamps, status, tokens, outcome categories) but no plans, replies, or code. The main agent may report outcomes with `record_advice`; **Your assessment** overrides it.
- **Compare advisors** — Select a main provider, model and stage. The table and its exports use all matching reviews over 7 or 30 UTC days. Adoption includes full and partial acceptance, divided by accepted and declined reviews. Unreported decisions and missing token counts stay separate. With a known provider and at least 10 ratings, you can choose an available alternative and confirm the change. This threshold does not imply statistical significance.

### Local usage and backups

- **Usage tracking** — **Settings → ChatGPT → Local usage** shows 1-, 7-, or 30-day UTC aggregates (total tokens, cached input ratio, outcomes, P50/P95 latency, throughput). No prompts, responses, images, or credentials are stored. Clearing usage removes all periods for the registration and preserves limits and presets.
- **Budget warnings** — Set optional daily and 7-day token/request thresholds that warn at 50%, 80%, and 100%. Thresholds never block requests or switch models.
- **Backup and restore** — Export settings (and optionally usage) as plain JSON up to 8 MiB. Selectable sections: `alias`, `favorites`, `models`, `presets`, `budget`, `advisor`, `usage`. Web restore defaults to **merge** (usage is replace-only) with preview fingerprints and undo history for up to 5 restores over 7 days. Backups include the saved advisor policy, not the active advisor selection, review ledger/history, credentials, or receipts.

## CLI reference

In an installed profile, run `node_modules/.bin/dsh-chatgpt-connect` (or its `.cmd` shim on Windows). Set `DSH_ROOT` to the `@deepseek-ai/dsh` package directory if `dsh` is outside `PATH` or wrapped.

Global flags:

- `--account <id>` — Target a specific registration for one command without changing the saved selection.
- `--lang en|ko|zh-Hans|hi|es|fr` — Override output language (otherwise `LC_ALL`, `LC_MESSAGES`, `LANG`, then `en`).
- `--version` / `--help`

```sh
# Accounts and sessions
dsh-chatgpt-connect accounts
dsh-chatgpt-connect account add <id> [--browser|--firefox]
dsh-chatgpt-connect account alias <id> <name>
dsh-chatgpt-connect account use <id>        # CLI-only override
dsh-chatgpt-connect account reset           # Return to profile/default
dsh-chatgpt-connect account remove <id>
dsh-chatgpt-connect login [--browser|--firefox]
dsh-chatgpt-connect status
dsh-chatgpt-connect logout
dsh-chatgpt-connect forget

# Compatibility, diagnostics, and discovery
dsh-chatgpt-connect compatibility [version]
dsh-chatgpt-connect doctor [--json]
dsh-chatgpt-connect models
dsh-chatgpt-connect test --model <id> [--tool]

# Usage, backup, and updates
dsh-chatgpt-connect usage [--days 1|7|30] [--format json|csv]
dsh-chatgpt-connect backup <file> [--include-usage]
dsh-chatgpt-connect restore <file> [--only alias,favorites,models,presets,budget,advisor,usage] [--merge] [--apply] [--include-usage]
dsh-chatgpt-connect check-update
```

Notes:

- `login` without `--browser` or `--firefox` prints the authorization URL for manual opening on the same machine.
- `test --model` consumes plan allowance (`1` request for text, up to `2` with `--tool`).
- `restore` previews changes unless `--apply` is passed. `usage` requires `--include-usage` and cannot be combined with `--merge`.
- `check-update` is explicit-only and queries GitHub Releases and the market index without sending account identifiers or installing anything.

## Storage, network, and troubleshooting

- **Credentials** — Stored in the OS keyring. ID tokens are verified and discarded. On Windows, registrations over 1,000 UTF-8 bytes are split into encrypted Credential Manager entries. No Codex credentials or API-key env vars are read.
- **Local state** — `~/.config/dsh-chatgpt-connect` stores the random host ID, per-account lock files, and the private SQLite preferences/usage database. Profiles sharing an `accountId` under the same home directory share registrations and local history.
- **Request timeouts and retries** — Inference uses stateless POST requests with timeouts of 90 s (headers), 180 s (first SSE event), 180 s (between events), and 20 min (total). Inference errors are not retried automatically; HTTP 401 triggers at most one token refresh for the next turn. Valid `Retry-After` headers on HTTP 429/503 are surfaced up to 7 days.
- **Background refresh** — Starts after 1 min, checks every 3 min max while healthy (renewing tokens 2 min before expiry), and backs off from 15 s to 5 min on failure. Catalog cache TTL is 6 hours (1 min retry when serving stale data).
- **Web settings security** — Requires a local owner session and same-origin `POST` (or verified desktop bridge marker when `Origin` is omitted).
- **Sign-in stalls and residency** — Browser consent times out after 10 minutes. If a workspace blocks plan sharing due to data residency, cancel and select an eligible workspace where permitted. Only an explicit residency callback error triggers `PLAN_RESIDENCY_RESTRICTED`. See [OpenAI plan sharing help](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites).
- **Diagnostics** — Run **Settings → ChatGPT → Run diagnostics** or `dsh-chatgpt-connect doctor`. Common codes (`UNAVAILABLE`, `ROUTE_OCCUPIED`, `SESSION_CHANGED`, `KEYRING`, `LOGIN_REQUIRED`, `ACCOUNT_REMOVED`, `KEYRING_SIZE`, `BROWSER_FAILED`) are documented in [docs/compatibility.md](docs/compatibility.md).

## Development

```sh
npm ci --ignore-scripts
npm run check         # Type-check and host matrix check
npm test              # Unit and loopback HTTP tests
npm run inspect:dsh   # Check installed DSH PTC transport (uses DSH_ROOT if needed)
npm run bundle        # Build dist/ and pack tarball
npm run verify        # check + test + inspect:dsh + disposable-profile smoke test
```

Additional scripts:

- `npm run test:web` — Headless browser suite using Chrome and an unlocked Secret Service (`CHROME_BIN`, `UI_PREVIEW=/path/to.png`).
- `TEST_KEYRING=1 npm run verify:release` — Full release verification including keyring lifecycle and browser suites (optionally set `PREVIOUS_BUNDLE=/abs/path.tgz` to test upgrade/rollback).
- `npm run benchmark` / `npm run benchmark:usage` — Offline performance and 15,000-attempt SQLite read benchmarks.
- Source CLI wrappers: `npm run auth -- <cmd>`, `npm run doctor`, `npm run models`, `npm run test:model -- --model <id> [--tool]`.

For an isolated offline mock profile:

```sh
export DSH_HOME="$(mktemp -d)"
dsh plugin --profile demo add "$PWD/0disoft-dsh-chatgpt-connect-0.51.0.tgz"
```

Add the override below to `$DSH_HOME/profiles/demo/cordis.patch.yml` to expose `chatgpt-connect-mock`:

```yaml
- id: chatgpt-connect
  config:
    mode: mock
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution rules and [docs/release.md](docs/release.md) for release qualification and publishing steps.

## License

[MIT](LICENSE)
