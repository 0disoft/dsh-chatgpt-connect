# Changes

## 0.51.3

- Include the 0.51.2 changes and close the second advisor test database before Windows removes its temporary directory.

## 0.51.2 (unpublished)

- Refresh the account, model, advisor and usage screens with section navigation and a more compact review menu.
- Handle mid-turn advisor requests, combine ratings for equivalent ChatGPT model IDs and distinguish custom shell commands when detecting repeated failures.
- Correct restored usage totals, preserve selective undo and report favorite ordering changes. Keep CLI exports within the backup size limit when compact JSON fits.
- Reject inconsistent streamed tool calls and malformed UTF-8. Preserve valid model settings and preset text across SQLite and backup round trips.

## 0.51.1

- Close the usage test database before cleaning up its temporary directory on Windows. This is the first published build of the 0.51 series.

## 0.51.0

- Show observed edits and uncertain changes in the review dock without collecting files or requesting extra reviews.
- Compare advisors by main provider, model and stage over 7 or 30 days. Confirm eligible choices before switching.
- Preserve completed feedback after edit observations. Separate single and dual estimates for conditional reviews, and keep external review history visible after disabling an advisor.

## 0.50.0

- Load external model lists only for advisor selection and share concurrent reads within a profile. Revalidate the selected provider on save.
- Reuse usage totals when opening details immediately after a matching summary. Refresh after database changes, recording issues or a new UTC day.

## 0.49.0

- Separate review history and exports by main provider. Keep earlier records under an unknown provider.
- Preview daily review limits, fallback behavior and estimated tokens for a supplied plan length before saving settings.

## 0.48.0

- Keep review permissions and reminders consistent across Native and PTC. Discard pending feedback when the main provider or reviewer selection changes.
- Share reservation, execution and settlement logic across single and dual reviews. Preserve the successful response when one reviewer fails.

## 0.47.0

- Explain Advisor Mode eligibility for the selected provider and model. Show observed review stages and temporary storage checks in diagnostics.

## 0.46.4

- Show connection requirements, model comparisons, check costs, review settings and usage limits directly in the settings tabs. Keep per-model editing optional.
- Simplify the advisor menu and feedback panel. Align comparison rows, separate sections with spacing and make budget fields easier to scan on narrow screens.

## 0.46.3

- Align the Advisor Mode panel with the chat input and keep the feedback toggle on the status line when space allows.
- Remove repeated labels for a single review and separate multiple reviews by stage and model. Improve paragraph spacing, Korean line wrapping and scrolling for long feedback.

## 0.46.2

- Clarify the two Advisor Mode choices in all six languages. When a review fails or reaches a limit, users can stop the task or continue with the selected main model alone. The behavior and default setting are unchanged.

## 0.46.1

- Dismiss the current review above the composer, or choose “Don’t show again” to hide the panel in this browser or app. Restore it in Advisor Mode settings. Reviews continue while the panel is hidden.

## 0.46.0

- Allow web and Context7 research before advisor review under normal Harness permissions. Include design and planning requests in automatic review.
- Remind the main model up to twice if it tries to finish a required stage without requesting advice. Stop the turn if it still skips the review.
- Show review progress and expandable feedback by stage and model above the composer in six languages, including partial results from dual reviews. The plugin keeps feedback in memory for up to 30 minutes.

## 0.45.1

- Keep primary buttons, Advisor Mode confirmations and dialogs readable in light and dark themes.
- Use matching system text and background colors for dropdown group labels and options.

## 0.45.0

- Add **Dual Advisor Mode** (`Policy.secondary` with optional `preset`, `effort` and `mode`: `always`, `conditional`, or `manual`) without changing SQLite `connect_schema.version` (`2`), staying backward-compatible with single-advisor settings and backups.
- Run Primary and Secondary advisors in parallel via `Promise.allSettled` with 70% reply word budgets (minimum 100 words), partial-success fallback when one advisor fails or hits a daily limit, duplicate/self-review guards, and per-advisor Review IDs so `record_advice` and `PairRoi` track each model independently.
- Support `/advise dual [preset] <question>` with command hint updates and a clear notice when no secondary advisor is configured, plus `isComplexPrompt()` activation for `conditional` mode.
- Add Secondary Advisor controls in Settings → ChatGPT with shared `<AdvisorOptions>`, Dual summary badge, 1-click preset pair chips (`Architecture + Devil`, `Review + Perf`, `Balanced + Devil`), external provider consent confirmation on save, 6-language localized strings, and `Primary + Secondary` / `Dual` badge display in the composer `AdvisorMenu`.

## 0.44.3

- Parse transfer requests before acquiring the settings lock and avoid holding `settingsBusy` during read-only `list` and `export` transfer operations so post-apply refreshes cannot reject concurrent backup validation or copy requests with `400 INVALID_REQUEST`.
- Keep the `@napi-rs/keyring` module hook active until test teardown in `test/account-actions.test.ts` and `test/vault-lock.test.ts` so lazy keyring imports stay stubbed on headless Linux runners without Secret Service.

## 0.44.2

- **Fixes**: Preserve connected active account state when `add`/`reconnect` fails before returning an auth URL; honor `continueOnFailure`/retry policy on pre-reserve aborts and `reserveReview` errors; show external-only advisor usage split bar when main requests are zero; attribute `chatgpt-connect` advisor usage to the reservation timestamp across UTC midnight; invalidate `account_meta` cache after native OAuth flow completion; reconnect `AdvisorMenu` SSE on EOF with out-of-order refresh guards; neutralize spreadsheet formula prefixes in `AdvisorHistory` ROI CSV export.
- **Security & resilience**: Bound SSE buffer size (64 KiB) and add a 60s idle watchdog timeout in `watchEvents`; preserve credential error codes across transient failures and prevent duplicate status refreshes; retry failed `AdvisorMenu` refreshes with exponential backoff; guard SSE writes against broken sockets and isolate `RevisionFeed` listener errors; preserve commit errors on failed login rollback; allow `remove` retry after keyring deletion and always clear `account_meta` in `finally`; share `readJsonReply` with HTTP status fallback codes; preserve usage report and `LimitsForm` dirty state on write failure; reject non-regular lock files as `VAULT_INVALID`; preserve and validate `retrySeconds` during batch probes; propagate abort signals in external advisor resolution and streaming loops.
- **Performance**: Use `advisor_started` index for recent history and merge 7d/30d `pairStats` into a single scan; avoid tearing down SSE streams on revision/busy updates in `usePanelSync` and add exponential backoff on long-poll fallback; abort superseded `AdvisorMenu` refreshes and skip redundant open fetches while SSE is healthy; parallelize independent slot reads in `vault.inventory()` and overlap `listExternalAdvisors` with `catalog.snapshot`; validate backup imports outside the SQLite write lock; replace N+1 `prefs.read()` with batched `prefs.aliases()`; deduplicate `usage-summary` fetches across tab switches.
- **Maintainability & tests**: Fix `Usage` abort guard on `readRequest`; extract shared `startRevisionWatch`, `wireCatalog`, `registerOAuthFlow`, `clearAccountMetaSafely`, `csvCell`, `runTransaction`, `readRetrySeconds`, `downloadBlob`, `usageCacheKey` helpers and reuse default SSE/week constants; add targeted unit tests covering panel actions, account removal/rename guards, vault lock validation, SSE edge cases, recommendation scoring, `connectionState` transitions, and mid-stream advisor aborts.

## 0.44.1

- Keep `connect_schema.version` at `2` while tracking additive migrations in `schema_migrations` so v0.28–v0.38 rollback profiles remain compatible.
- Drop and recreate the `clear_workload` trigger before rebuilding legacy `workload_daily` tables during schema v5 migration.
- Close the persistent SQLite preferences store before removing temp directories in `test/web.test.ts` to prevent Windows `EPERM` cleanup failures.

## 0.44.0

- Support opt-in concurrent multi-account routing (`extraAccounts` in profile config) exposing additional accounts under `chatgpt-connect:<accountId>` alongside the primary route without stopping active agents or reloading profiles.
- Add SQLite schema v5 with a non-sensitive `account_meta` metadata index so panel account lists reuse cached metadata instead of running serial OS keyring scans on routine refreshes, while explicit account operations still refresh ground-truth keyring inventory.
- Separate main-chat and Advisor usage accounting (`mode: "advisor"` in `workload_daily` and `advisorUsage` on usage reports, excluding Advisor calls from chat model recommendations) and add 7-day / 30-day per-model-pair Advisor ROI reports (`byPair` / `byPair30d`) with CSV and JSON export in the Advisor History panel.
- Modularize `cli.ts` into a side-effect-free, injectable `runCli(argv, deps)` entrypoint with dedicated unit tests, and separate single-pass `verify:browser` from optional `verify:browser:determinism`.

## 0.43.0

- Support multi-provider Advisor Mode through Harness `ctx.llm` (enabling built-in providers such as Google AI Studio, Google Vertex AI, Anthropic, or OpenAI Codex as read-only reviewers alongside ChatGPT Connect favorites), backed by SQLite schema v4 (`advisor.provider` and provider-scoped favorite triggers).
- Add configurable Advisor reasoning `effort`, `maxWords` reply limit, `allMainProviders` opt-in (allowing non-DeepSeek main models while guarding against self-review), and generalized/wildcard tool classification (`toolPatterns` for read-only, edit, and shell/MCP tools).
- Fix `manual` Advisor mode skipping a mid-turn `/advise` command in the same turn.
- Add estimated token reservation (`advisor_attempt.reserved`) so concurrent multi-profile Advisor reviews run in parallel when daily token budget remains available, and include the optional `advisor` policy section in settings backup/restore without ever auto-enabling Advisor Mode.

## 0.42.0

- Stream OpenAI Responses reasoning summaries (`response.reasoning_summary_text.delta` / `done` and completed `reasoning` items) into Harness `reasoning` stream blocks while keeping reasoning-only replies guarded by `EMPTY_RESPONSE`.
- Replace quadratic tool-argument string concatenation in `ToolStream` with 128-delta chunked buffering, and coalesce multi-text-block user messages into a single Responses user item.
- Add a session-scoped bounded LRU `ImageCache` (16 MiB) on `Catalog` to avoid re-reading and re-encoding unchanged screenshots on multi-turn chats, cleared on logout, switch or disposal.
- Add a secret-free 50-entry diagnostic ring buffer included in `doctor` reports, replace bare catch blocks with redacted diagnostic recording, and surface sanitized failure codes and retry delays when Advisor reviews fail.

## 0.41.0

- Reorganize Settings → ChatGPT into four tabs (Account, Models, Advisor, Usage & Diagnostics) with cross-tab setup jumps, a dedicated Advisor tab with quick model-starring links, and a slim summary footer in `settings.models.footer`.
- Replace all blocking `window.confirm()` dialogs with an accessible non-blocking confirmation modal (and an inline two-step confirmation strip inside the composer Advisor menu).
- Deduplicate injected `<style>` tags in `document.head`, align panel styling with Harness `--dsw-*` design tokens, and protect dirty model, advisor, preset and budget forms from being reset by background sync updates.
- Add authenticated SSE revision push (`x-connect-action: events`) with automatic fallback to revision long-polling, emit revision notifications immediately on OAuth sign-in completion, and keep the composer `AdvisorMenu` synchronized on open and across live updates.

## 0.40.0

- Migrate the settings panel transport to a versioned UTF-8 JSON POST body RPC (`v: 1`) while retaining legacy header parsing for older panels. Map panel and transfer errors to semantic HTTP status codes (`401`, `403`, `409`, `429`, `503`, `504`, `400`).
- Split panel request locking into separate `auth`, `probe` and `settings` domains so quick settings edits stay responsive during slow model checks, and bring `transfer` requests under the `settings` mutex.
- Replace SQLite table-count version detection with an explicit migration registry (`connect_schema` v3 + `schema_migrations`), create a pre-upgrade `preferences.sqlite.v39.bak` safety snapshot for pre-v3 databases, convert all positional SQLite `INSERT` statements to explicit column lists, and centralize account cleanup tables.
- Generalize nested Harness authentication detection for DSH `>=0.3.0-alpha.0` (including `0.4.x`/`1.0.x`), cache synchronous DSH 0.3 `tools.include` advisor lookups against `RevisionFeed`, derive archive checks from `package.json` `files`, and focus default upgrade qualification on schema milestones (with `--all` for the full history).

## 0.39.0

- Cache account manager handles, `@napi-rs/keyring` module loads and OpenAI JWKS verification sets per registration, and eliminate duplicate keyring reads on connected panel status views. Handle extended SQLite lock error codes during cross-process vault locking.
- Enable SQLite WAL mode with `PRAGMA synchronous=NORMAL` and `PRAGMA foreign_keys=ON`. Run non-expired usage reads inside `BEGIN DEFERRED` snapshots instead of exclusive write locks, check expiry before pruning, and stop `prefs.recent` updates or unchanged preference reconfigurations from causing revision and `llm/models-updated` storms.
- Emit UTF-8 in the browser bundle and strip server-only CLI/callback locale strings, reducing `dist/client.js` by ~20% (~63 KB).
- Fix React StrictMode `AbortController` handling and unknown section labels in settings transfer, protect in-flight budget saves from the 60-second usage poll, stabilize `usePanelActions` callbacks to restore `ModelRows` memoization, and reset model forms only after a confirmed reset request.
- Continue scanning `PATH` when an unrelated `dsh` executable precedes DeepSeek Harness, guard `signIn.add()` against concurrent pending sign-ins, and fall back to `firefox` on `PATH` when Linux `systemd-run` is unavailable.

## 0.38.3

- Fix ChatGPT Connect settings on Windows when Harness 0.3.0-rc.4 authenticates the desktop owner outside the device registry. Harness must verify the desktop session and return the same owner.
- Open the validated sign-in URL directly from the desktop app. Keep the existing browser popup flow. Windows desktop sign-in and plan approval were confirmed manually.

## 0.38.2

- Support settings and transfer requests when the desktop bridge omits Origin and Harness identifies the authenticated local owner as a desktop device. Browser requests still require a matching Origin.
- Add DSH 0.3.0-rc.4 to the experimental compatibility matrix. Desktop requests were simulated on Linux. Native Windows app verification is pending.

## 0.38.1

- Group Advisor Mode controls by review timing and budget. Show tips for the selected options and keep examples and usage details collapsed.
- Clarify daily limits and distinguish successful reviews from a success rate in all six languages.

## 0.38.0

- Choose a starred reviewer or turn off Advisor Mode directly from the composer menu alongside Model and Effort. DeepSeek stays in charge of the task.
- Show the selected reviewer, review trigger and shared profile scope in six languages. When GPT is selected as the main model, the menu explains how to switch back to DeepSeek.
- Keep the existing confirmation before sharing plans with OpenAI. The menu and Settings use the same account preference.

## 0.37.2

- Keep connection test feedback tied to the selected model and its latest check.
- Reject inconsistent usage aggregates and malformed preset names before restoring a backup.
- Classify tool result turns correctly after tool updates and reduce overhead during long streamed replies.
- Release unused response bodies after OAuth operations and failed update checks.
- Verify advisor reservation rollback and pending review expiry across profiles.

## 0.37.1

- Keep repeated failure advice pending across tool batches and match equivalent JSON arguments regardless of key order.
- Resume the configured review policy after a nested PTC call is cancelled.
- Preserve model checks during temporary settings read failures and ignore late results from previous model configurations.
- Resume status polling on tab return and reduce overhead when streaming text.

## 0.37.0

- Track review stage, model pair, preset, timing, token usage and optional DeepSeek disposition locally, without copying review content.
- Filter the latest 30 reviews by stage. Correct or restore the reported outcome and see seven-day adoption counts for each stage.

## 0.36.0

- Add optional end-of-turn review after supported edits and advice after two matching consecutive tool failures. Each can trigger once per automatically reviewed turn.
- Keep follow-ups within existing attempt and daily limits. Send model-prepared summaries with optional code excerpts instead of collecting raw workspace data.

## 0.35.0

- Choose automatic review before implementation, local Smart filtering or manual-only review. Existing registrations keep the previous behavior.
- Use `/advise [preset] [question]` to queue a read-only DeepSeek consultation under the same limits.
- Save a review focus or override it once with balanced, architect, reviewer, performance or devil.

## 0.34.0

- Set per-turn attempts and shared daily request and reported token limits for Advisor Mode. Reject duplicate plans within a turn.
- Choose whether to block implementation or let DeepSeek continue after a failed or unavailable review.
- Show today's and seven-day advisor usage separately in all six settings languages.

## 0.33.0

- Add opt-in Advisor Mode for primary DeepSeek agents. Choose a starred ChatGPT model to review a plan before tool-based implementation in Native and PTC mode.
- Keep review requests separate from the main conversation and tool definitions. Return feedback to DeepSeek for the final decision. Block implementation when review fails.

## 0.32.2

- Show only available favorites in the chat picker. Star models in Settings → ChatGPT to add them. Keep the full catalog in settings and preserve existing model selections.
- Display ChatGPT Connect in the Harness plugin list.
- Accept DSH and its LLM peer from 0.2.2-rc.5 onward. Keep runtime interface checks and track tested releases separately, including experimental 0.3.0-rc.2.

## 0.32.1

- Close SQLite test connections before removing temporary directories on Windows. Includes the 0.32.0 changes below.
- Wait for budget synchronization before changing usage periods and verify cancellation before sending a batch probe in the browser fixture.

## 0.32.0

- Download settings and preview selective JSON restores in six languages. Web merges keep existing values by default.
- Copy settings into the active registration with destination catalog warnings. Credentials, aliases and usage stay separate.
- Keep up to five local restore snapshots for seven days. Detect stale previews and undo the latest restore without overwriting subsequent edits.

## 0.31.0

- Suggest models for five task goals using local, filtered observations, effective capabilities and completed checks.
- Add optional preset requirements and compatible alternatives with explicit editing.
- Separate probes from chat requests and group timing by tool activity, images and input size. Include these bounded aggregates in optional usage backups.

## 0.30.0

- Persist completed response and tool checks locally with account, capability, effective setting and Harness version checks.
- Compare advertised image input, effective context, verified results and recent non-test activity.
- Run selected checks sequentially with an explicit request ceiling, optional rechecks, progress and cancellation.

## 0.29.0

- Route existing settings requests through account, catalog, model settings, preset, usage and diagnostic commands. Older panels keep the same headers.
- Separate panel actions, subscriptions and language preferences. Reuse model ordering, filters and rendered rows while unrelated panel state changes.
- Move six languages into independent catalogs with stable keys, locale-aware counts and automated translation checks.

## 0.28.0

- Migrate SQLite extensions once under a write lock and retain compatibility with earlier profiles.
- Retry local lock failures once, deduplicate usage writes and flag potentially incomplete usage and budget totals.
- Notify profiles sharing the account immediately within the same plugin process. Reduce idle polling while keeping active revision checks at two seconds.

## 0.27.0

- Add experimental DeepSeek Harness 0.3.0-rc.1 support alongside 0.3.0-alpha.1 and verified 0.2.2-rc.5.
- Show browser sign-in, image input and profile switching availability in settings diagnostics in six languages.
- Keep text models usable when the host attachment reader is unavailable and restore image support when it returns.
- Generate npm compatibility ranges and CI test versions from the same host list. Probe new hosts in isolated copies.

## 0.26.0

- Separate account access, plan sharing, catalog discovery and optional text and tool checks in setup.
- Explain workspace restrictions during browser consent and recognize explicit residency errors on the callback.
- Distinguish reconnecting from adding an account, show masked addresses with aliases and explain shared registration removal in six languages.

## 0.25.0

- Use English, Korean, Simplified Chinese, Hindi, Spanish or French in settings, CLI help, diagnostics and browser sign-in responses.
- Follow the Harness language automatically or save a browser preference. Use `--lang` to override the CLI locale.
- Include installation guides in all six languages. Keep JSON, CSV, error codes and command names stable.

## 0.24.2

- Exercise the native PowerShell tool on Windows and Bash on Linux and macOS in the Harness integration suite.

## 0.24.1

- Allow concurrent Windows profile writers more time to acquire the SQLite lock.
- Compare canonical Harness installation paths on systems with symlinked temporary directories.

## 0.24.0

- Preview per-section changes and restore selected settings with `--only`.
- Merge missing entries while preserving destination values with `--merge`.
- Restore usage independently with explicit opt-in and report expired request counts.
- Keep the version 1 backup format and default replacement behavior.

- Check retained usage totals before restoring. Refresh other profiles when a registration is removed.
- Honor the default account in CLI profiles with no mode. Stop cancelled sign-ins before browser launch.
- Retry interrupted catalog reads once and clear the signed-out catalog before local cleanup.
- Load model settings on first expansion and index monthly latency summaries.

## 0.23.0

- Record bounded first-text and completion histograms, including optional backup and restore.
- Compare model outcomes, token share and recent periods. Export individual models as CSV or JSON.
- Show 50%, 80% and 100% local warnings, top contributors and projected threshold times.
- Aggregate usage in SQLite and defer detailed reads until the panel opens.

## 0.22.0

- Compare model capabilities with effective defaults and inspect the last completed response and tool checks.
- Confirm a web tool round trip using up to two plan requests. No code from the model runs.
- Edit, rename, describe and duplicate presets. Review incompatible settings and transfer supported values to a replacement model.
- Keep preset notes in a separate table and include them as optional backup fields. Earlier backups remain readable.

## 0.21.0

- Separate catalog discovery, account renewal, shared lookups and local model options while preserving the adapter interface.
- Share response types between the panel and host. Route settings commands independently of HTTP admission.
- Share the profile revision check across visible settings panels. Cancel outstanding waits on hide, disconnect or shutdown.

## 0.20.0

- Guide first-time setup in Korean and English with shortcuts to the next step. Model tests remain opt-in.
- Keep account lists open across panel remounts, serialize foreground actions and confirm switches through bounded status reads.
- Exercise upgrades from 0.19.0, repeat browser qualification and check the installed npm archive in the host matrix.

## 0.19.0

- Show a shared ChatGPT Connect icon in the installed plugin list and plugin market.
- Keep streamed tool calls and session renewal consistent, validate backup restores and preserve transaction errors.
- Reduce image, streaming and accounting overhead. Share settings validation and command dispatch.
- Added scheduled DSH discovery, isolated candidate qualification and synthetic catalog, event and usage fixtures.
- Added versioned settings backup, preview and atomic restore with optional usage transfer.
- Added an opt-in release check and environment details in redacted diagnostics.
- Verify the tagged package, GitHub asset digests and market pin before npm publication. Test both release installation paths.

## 0.18.0

- Added advisory local token and request budgets for today and the last seven UTC days.
- Compare observed latency, speed, cache and failures by model. Filter by results, images and context.
- Save task presets and review changes to advertised model capabilities.
- Export daily and model aggregates to CSV or JSON from settings or the CLI.

## 0.17.0

- Set independent header, first-event, idle and total deadlines for inference.
- Report retry delays and stream failures. Allow one transient catalog retry without replaying inference.
- Show local streaming times and failure stages alongside usage.
- Prepare two images concurrently and encode directly from each byte view.
- Extend offline benchmarks and qualify rollback through 0.16.0.

## 0.16.0

- Shared a versioned preferences database within each profile and combined usage and recent-model writes into one transaction.
- Added local model preference synchronization across running profiles without forcing catalog refresh.
- Split settings handlers, validated the shared request contract and consolidated UI transitions.

## 0.15.0

- Added Windows preview support, including encrypted multi-entry storage for large credentials and Windows integration jobs.
- Added default browser login and shared runtime compatibility diagnostics.
- Invalidated CLI overrides for deleted registrations and extended rollback coverage through 0.14.0.

## 0.14.0

- Centralized Harness compatibility checks, browser admission and image limits. Added an offline version query.
- Added archive verification, checksum generation, guarded release workflows and a separate opt-in npm publication workflow.
- Added four upgrade and rollback paths, native credential store CI checks and Korean setup instructions.

## 0.13.0

Local usage by registration and model, daily history and CLI reports.

## 0.12.0

Screenshot input, model-specific defaults and per-request tool validation.

## 0.11.0

Account dashboard, guarded profile switching, favorites and recent models.

## 0.10.0

Named registrations with isolated credentials and profile selection.
