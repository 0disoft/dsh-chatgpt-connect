# DSH ChatGPT Connect

An independent MIT-licensed plugin for DeepSeek Harness. Choose a ChatGPT registration per Harness profile, discover its available models and use screenshots, streamed text and tools in native or PTC mode.

[한국어](docs/ko.md) · [简体中文](docs/zh-Hans.md) · [हिन्दी](docs/hi.md) · [Español](docs/es.md) · [Français](docs/fr.md) · [Compatibility and recovery](docs/compatibility.md) · [Changes](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

**v0.46.1** · Live Business sign-in and Astra access remain unverified. Your workspace must allow plan access. Model availability depends on the account. This project has no affiliation with OpenAI or DeepSeek.

## Install

Run `dsh-chatgpt-connect compatibility` to identify the installed Harness version or append an exact version to check the matrix offline. The verified version is 0.2.2-rc.5. Installation accepts DSH >=0.2.2-rc.5, including newer prereleases under the Harness version policy. Support for 0.3.0-alpha.1, 0.3.0-rc.1, 0.3.0-rc.2 and 0.3.0-rc.4 is experimental. Unlisted versions remain unverified and must provide the required LLM APIs. See the [release procedure](docs/release.md) for checksum generation and publication gates.

Use a supported DSH version on a local desktop with an unlocked OS keyring. Start with a separate profile. Choose one installation method.

- **Plugin market** — Enable **Plugins → Experimental plugins → Custom plugin indexes**. Open **Discover → Add index source**, paste the URL below, then select **ChatGPT Connect** and review the pinned Git revision before installing.

```text
https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json
```

- **Release archive** — Download the matching tarball and SHA256SUMS when available from [GitHub Releases](https://github.com/0disoft/dsh-chatgpt-connect/releases). Keep both in the same permanent directory. From that directory on Linux, run

```sh
sha256sum -c SHA256SUMS
dsh plugin --profile web add "$PWD/0disoft-dsh-chatgpt-connect-0.46.1.tgz"
```

Restart the profile, open **Settings → ChatGPT**, sign in and sync models. Star a model, then select it under **ChatGPT Connect** in chat. The built-in `openai-codex` route uses separate configuration.

The setup guide separates installation and provider checks, sign-in, plan sharing, model discovery, text response and tool results. The last two checks are optional and apply to the selected test model. A listed model has not necessarily passed a request. Text uses one plan request and tools use up to two. Run diagnostics to check Harness, provider registration and the OS keyring without inference. The guide collapses once the account and catalog are ready. Only the account list's open/closed preference is kept in tab storage. Returning to settings reads the current profile again.

The package name is **@0disoft/dsh-chatgpt-connect**. The unscoped npm package belongs to a different project. If your profile has our older local development bundle, remove that bundle before installing the scoped version. The keyring and registration location stay the same. To uninstall, forget the account first if you want to remove its credentials, then run `dsh plugin --profile web remove @0disoft/dsh-chatgpt-connect`.

### When sign-in stalls

Open **Troubleshoot sign-in and plan sharing** while waiting for consent. A workspace may allow external apps but still restrict plan sharing because of data residency. If the browser shows this restriction, cancel the pending sign-in and choose another eligible workspace where permitted. Only an explicit residency error returned to the local callback produces `PLAN_RESIDENCY_RESTRICTED`. A browser-only error can leave the plugin waiting until cancellation or timeout. See [OpenAI plan sharing help](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites).

**Sign in again** uses the original registration. Use **Add or switch accounts** with a new ID for another account. Forgetting or removing a registration signs out every profile using it and clears its local settings, presets, budgets and usage history.

## Advisor Mode

Choose a DeepSeek main model in chat. In **Settings → ChatGPT**, star an available reviewer such as GPT-6.3 Astra. Open the model menu in the composer, choose **Advisor Mode** alongside **Model** and **Effort**, then pick the reviewer and confirm. Selecting GPT under **Model** instead makes it the main model. You can also use **Settings → ChatGPT → Advisor Mode**. The default is **Off**. This opt-in applies to all profiles sharing that registration. Switch it off or unstar the reviewer to revoke it. Backups do not enable review.

On the main agent of the built-in DeepSeek Account and official API routes, DeepSeek can inspect files with read, read_image, glob and grep, and research with web_search, web_fetch, context7_search and context7_get_docs under normal host permissions. When review is required, before other tools including shell commands and delegation, it must submit a plan with `request_advice`. Native and PTC tools wait until a subsequent step receives the feedback. DeepSeek decides what to implement. Design and planning requests also require review. If the main agent tries to finish a required stage without calling the advisor, it gets up to two reminders, then the turn stops with an error. Simple questions can be answered directly. By default one failed review blocks implementation for that turn.

On hosts with a conversation input dock, expand **Show feedback** above the composer to read each advisor’s response by stage. The plugin keeps this view in memory for the current turn, up to 30 minutes after the last update (32 sessions). A new turn or restart clears the view. Harness may retain its own transcript.

Select **×** to dismiss the current review. Check **Don’t show again** before closing to hide the panel in this browser or app. Restore it under **Settings → ChatGPT → Advisor Mode → Show review status in chat**. Reviews continue while hidden.

Open **Advisor budget and usage** and choose **Review trigger** and **Review focus**. Save the settings to apply them to new turns.

- **Design and implementation** (default) reviews designs even when no files change.
- **Smart** skips short text requests for routine edits such as spelling, button color and font size. It uses local keyword rules in six languages. Ambiguous requests normally retain review, but phrasing can affect classification. Choose the default when mandatory review matters.
- **Manual only** allows regular tasks to proceed without review. Keep a starred advisor selected and use `/advise` for a read-only consultation in any trigger mode.

Try `/advise`, `/advise What am I missing?` or `/advise architect Check module boundaries`. The first word can override the saved focus for that consultation. Use `balanced` (default), `architect` (design), `reviewer` (code correctness), `performance` (bottlenecks) or `devil` (challenge assumptions). The command queues a DeepSeek turn to prepare the review request. That turn may inspect files and report advice but cannot run shell or editing tools. Normal budgets and plan charges apply.

Two optional follow-ups are off by default. Each needs one additional attempt, so set **Attempts per turn** to 2 for one option or 3 for both. They apply only to automatically reviewed turns. Retries share this budget. Daily limits and the existing failure policy still apply.

- **Review changes before finishing** asks DeepSeek to summarize the actual change, relevant code excerpts and verification results when the turn would end. A successful write, edit, apply_patch or modifying str_replace_editor call qualifies. Shell-only and delegated edits are not detected. The advisor can suggest corrections. DeepSeek decides whether to apply them. A second edit does not start another review.
- **Ask after two matching failures** requests diagnosis once after consecutive matching tool failures. Bash and PowerShell nonzero exits are matched by command and exit code. Native calls and nested PTC calls count. The PTC wrapper does not count twice.

Use the same panel to set 1–3 attempts per turn, daily requests and daily tokens. Extra attempts allow a revised plan after a failed review. Identical plans are not resubmitted. Choose **Continue with DeepSeek** to proceed without feedback from the next step on failure or when a limit prevents review. Cancelled turns never switch to solo execution.

Daily limits default to zero (unlimited) and reset at 00:00 UTC. Profiles using the same registration on this device share all limits and counts. Each admitted attempt counts, including failures. The token check uses reported input (including cached tokens) and output (including reasoning). A final review can exceed the budget. Missing counts are marked and excluded from token totals. With a token budget, another in-flight review temporarily prevents admission. The separate local usage warnings are unchanged.

Today and seven-day totals show advisor attempts, successful reviews, mean duration and tokens. They overlap general usage, so do not add them together. Clearing local usage resets the counters and retains limits. The local advisor ledger and policy are excluded from backups.

Each review sends reviewer instructions and a DeepSeek-written summary (up to 8,000 characters) to OpenAI. Summaries can contain sensitive task details, code or error excerpts. The plugin does not automatically attach files, diffs or tool logs. Enable only for work you may share. Reviews consume plan allowance and use medium effort when supported. The reviewer receives no tools. Review feedback becomes part of the DeepSeek conversation.

### Review history

Open **Advisor budget and usage → Review history** after a review. The list shows the latest 30 attempts in the last 30 UTC days for the active registration, including failed and unfinished attempts. Filter by plan, diagnosis, code review or consultation. Attempts made before v0.37 still count towards budgets but have no review metadata.

DeepSeek can call `record_advice` with the ID of a review delivered in the same turn and its outcome. This local tool does not call the advisor. Reporting is optional and may require another main-model step. The history stores model IDs, stage, focus, timestamps, status, token counts and outcome categories. It does not copy plans, replies or code. The original conversation still contains the exchange. Clearing local usage or forgetting the registration removes the history.

**Your assessment** overrides the report. Select **Use DeepSeek report** to undo a correction. Adoption covers the last seven UTC days, including today, across all matching reviews even when only the latest 30 are visible. It divides fully and partly applied reviews by the sum of fully applied, partly applied and declined reviews. Reviews needing no change, unreported outcomes and failed or unfinished attempts are excluded. A dash means no eligible reports. This rate describes reported use. It cannot establish code quality or savings.

## Select an account for a profile

Existing profiles automatically use `default`. Version 0.10 reads the original keyring entry and uses the original lock in place. No token copy, new consent or credential rewrite is needed for migration.

Open **Settings → ChatGPT → Add or switch accounts**. Give the registration a non-sensitive local ID, click **Add account** and complete browser consent. The original profile stays active until you explicitly switch. Use **Edit alias** to give a registration a short display name. Use **Sign in again** for a signed-out entry and **Remove** to forget a saved registration across profiles sharing it.

**Switch** verifies the destination account and its visible model list before saving it as this profile's default through the Harness configuration editor. Wait for active work to finish first. Switching keeps existing chats and their history intact. Start a fresh chat before sending data to a different workspace. Other running profiles have independent tasks and cannot be checked by this profile. Sign-out or deletion of a shared registration affects them too.

The chat picker shows only starred models available to the active registration. With no favorites, no ChatGPT Connect models appear in chat. Settings still lists all available models, with favorites and up to five recent models first. Selecting a model name sets the response test target. Successful calls also update recent models. Your chat selection is still controlled by Harness. The plugin keeps account aliases, model ID preferences and CLI overrides in a private local SQLite database under `~/.config/dsh-chatgpt-connect`. Use non-sensitive labels. Credentials remain in the OS keyring.

For manual setup, merge this item into the target profile's `cordis.patch.yml`. Keep unrelated settings intact.

```yaml
- id: chatgpt-connect
  config:
    mode: profile
    accountId: work
```

Restart the profile. Check that **Settings → ChatGPT** shows **work**, then sign in there. Choose the intended workspace. The name is a local label and does not select a workspace on the OpenAI consent screen. Start a new chat when changing accounts. An existing conversation can contain material from the previous workspace.

- Use a non-sensitive ID of 1–48 lowercase letters, digits or hyphens starting with a letter. IDs appear in settings, lock filenames and DSH flow names. Reserve `default` for the original account. Remove this override to restore the default registration.
- Each ID gets separate keyring storage and a renewal lock. A missing named registration stays disconnected. Signing out preserves the issued client ID for the next sign-in. Forgetting deletes the local registration. Both operations affect only profiles sharing that ID. Do not delete lock files or host identifiers.
- The installed profile CLI reads its profile through DSH's configuration loader. A checkout uses `default`. An explicit `--account` targets one registration for that command without changing profile settings. The accounts command lists registered IDs, including signed-out registrations. It excludes tokens, account addresses and workspace identifiers.
- On rollback to v0.9, keep the named override in place to disable the provider in that profile. The old standalone CLI always targets `default`. Named entries remain available after reinstalling v0.10. Avoid running an old CLI to manage a named account.

```sh
dsh-chatgpt-connect accounts
dsh-chatgpt-connect account add personal
dsh-chatgpt-connect account alias personal "Personal"
dsh-chatgpt-connect account use personal
dsh-chatgpt-connect account reset
dsh-chatgpt-connect login --account work
dsh-chatgpt-connect status --account work
dsh-chatgpt-connect doctor --json --account work
dsh-chatgpt-connect models --account work
```

The CLI keeps a separate selection per installed profile or standalone checkout. `account use <id>` selects a signed-in registration for CLI commands only. `account reset` returns to the profile selection or standalone default. Explicit `--account` takes precedence. Use `account remove <id>` to revoke and forget a registration. Switching in the web panel updates the actual Harness profile. Rolling back to v0.10 retains that selection, while CLI overrides, aliases and favorites are ignored by v0.10.

## Compatibility and recovery

This plugin registers a separate `chatgpt-connect` route and a browser authorization flow with DeepSeek Harness 0.2.2-rc.5 or later. Each profile selects one registration at a time. The default account mode advertises only the visible models returned for the signed-in account. Sign-in does not send an inference request. The optional mock model is for text probes only. The web settings panel supports six languages.

Run **Diagnostics** in settings to check whether the running host provides browser sign-in, image attachments and profile account switching. These checks report local capabilities. They do not verify model access. If the attachment service is unavailable, text requests still work and the plugin hides image support until the service returns.

### Compatibility policy

Settings require a local owner session. Browser requests must use a same-origin POST. When the desktop app omits Origin, the plugin checks the desktop bridge marker and requires either a desktop session verified by Harness for the same owner or a registered desktop device.

Inference allows 90 seconds for response headers, 180 seconds for the first SSE event and 180 seconds between events, up to 20 minutes from dispatch. Harness and diagnostic probes may set shorter deadlines. A valid Retry-After on HTTP 429 or 503 supplies a suggested wait of up to seven days. Check partial output before manually retrying. A disconnected stream cannot finalize a pending tool call.

Local usage shows average time from dispatch to the first event and first text, plus average time from first text to the end of the attempt. Each average includes only attempts reaching that milestone. Failed attempts are grouped by stage. Earlier versions have no timing samples. The adapter prepares up to two image variants at a time per request.

A rejected access token triggers at most one renewal for that exact registration. Only catalog reads can retry automatically in the adapter. Inference failures return to the caller without a second POST. Check whether a tool produced side effects before retrying an interrupted turn.

Run `TEST_KEYRING=1 npm run verify:release` on a Linux desktop with Secret Service and Chrome. Set PREVIOUS_BUNDLE to the prior compatible tarball path to additionally test upgrading and rolling back, then removing and reinstalling. Both browser passes must succeed. These tests use disposable profiles and simulated OpenAI responses. They do not certify a live account or a particular model. A GitHub Actions workflow covers portable checks on Windows, macOS and Linux when the repository is published. The CI jobs exercise native keyrings on all three OS families and Chrome on Linux, Windows and macOS. Check job results before claiming platform support.

### Web settings

Open **Settings → ChatGPT** or expand **ChatGPT Connect** at the bottom of **Settings → Models**. The web controls require the authenticated local Harness browser on the same machine as the OAuth callback. They are available in account and profile modes. Allow the sign-in tab to open, choose the intended workspace and return to the panel to see the result. Cancel an unfinished attempt before trying again.

- Choose a language in Settings → ChatGPT. Auto follows Harness and falls back to the browser when Harness lacks the browser language and defaults to English. An explicit choice is stored in this browser. The CLI accepts `--lang en|ko|zh-Hans|hi|es|fr` before or after the command. It otherwise checks `LC_ALL`, `LC_MESSAGES`, then `LANG`. Unrecognized languages use English. Commands, error codes, JSON and CSV fields stay unchanged. Email is masked before saving, when provided by a new sign-in.
- Refresh status checks the keyring session. Sync models refreshes the catalog without inference. Search matches display names and IDs.
- Test response sends a single synthetic request after confirmation. It may consume plan allowance or credits. The selection is limited to the test and leaves the chat model unchanged.
- Sign out removes local tokens and attempts revocation. Forget account also removes the local registration. These operations affect every profile sharing this account on this computer.

Run `npm run test:web` on Ubuntu with an unlocked Secret Service and Google Chrome (or set CHROME_BIN). It uses an isolated local profile, temporary keyring entry, synthetic account data, a stub sign-in tab and mock network responses. Set UI_PREVIEW to a PNG output path to capture the test panel. The browser suite never submits a real login or model request.

### Model behavior

- Sign-in through the Harness triggers discovery immediately. External CLI changes are checked before inference and during background refresh. A prepared request for a previous registration fails if the account has changed. The in-memory catalog is revalidated every six hours. Concurrent lookups share one request. On transient service failure, the last valid catalog for that session can be reused with a one-minute retry interval. Logout and account changes invalidate it.
- Model names, context window and reasoning choices come from the visible catalog. Unknown models and unsupported reasoning choices fail explicitly. No fallback to a different provider or API key is permitted.
- The adapter posts stateless, streamed text requests to the public Responses endpoint. It rebuilds conversation history, maps system instructions to developer messages, and excludes unsupported temperature and output limits. No server-side continuation ID is sent. The adapter reports cached input separately and never echoes raw HTTP errors.
- Each turn sends the current Harness tool definitions as developer `additional_tools`. The adapter maps function calls and text results by call ID. Mock mode stays offline. The disconnected override disables both sign-in and inference.

### Agent execution

Harness owns the file, shell, approval, PTC and delegation services. Choose native or PTC mode and enable teamwork in the host when needed. This plugin does not grant permissions or execute programs. Native mode offers the exact active tool names. PTC supplies the host's `run_code` transport and SDK instructions. The host recomputes available tools for each step.

Argument fragments stream as progress. The adapter verifies the offered name, IDs, object-shaped JSON and final response before closing tool blocks. Parallel calls keep independent argument buffers. A dropped stream cannot finalize an outstanding call. An error result is identified in the next turn. Each request uses a snapshot of the current tools. Removed schemas stay unavailable even when older calls and results are replayed. Hosted OpenAI tools remain outside this implementation.

### Choosing models

Select a test model to compare advertised capabilities and effective defaults. **Test response** uses one request. **Test tool call** uses up to two plan requests after confirmation. It checks a simulated function call and a random result marker without executing generated code. A mismatch is a failed check, not proof that a model lacks tool support. The CLI and panel share the latest completed text and tool checks for the registration in local SQLite. Restarting Harness preserves results. Changing the account session, advertised capabilities, effective settings or Harness version invalidates affected results. Forgetting the registration deletes them. Results are excluded from settings backups.

Open **Compare capabilities and run checks** to see catalog image support, effective context, dated checks and recent non-test activity in this running session. Select models and one check type. Completed checks, including mismatches, are skipped unless you opt to repeat them. Review the maximum request count before confirming. Checks run sequentially and stop on request errors. Cancelling aborts the current request and prevents further checks. Requests already sent may count toward your plan.

Under **Model settings**, enter a task name and save up to 32 presets per registration. Saving keeps current defaults. **Apply preset** updates context and reasoning defaults for the specified model and selects it for the connection test. Choose your chat model in Harness separately. Use **Edit preset** to rename, change the target or edit the optional description (up to 160 characters). **Duplicate preset** saves a separate copy. Names must be unique when editing or copying. Review unsupported values before moving to another model. **Review saved settings** removes incompatible overrides only after confirmation. Removed models stay available for preset reassignment or deletion. The latest catalog comparison shows changes between the last two distinct successful lists, including advertised context, reasoning options and image support. Local caps do not affect this comparison.

**Model filters** combine image support, minimum effective context and observed results for the selected usage period. Error filters count failures and rate limits. Speed and first-text rankings require at least three corresponding samples. They cannot measure answer quality.

### Local usage

Expand **Local usage** in ChatGPT Connect settings to see today, 7 days or 30 days, including the current UTC day. The settings panel refreshes local counts every minute while visible, even when Local usage is collapsed. Use **Refresh usage** for a fresh local read. The CLI returns the same daily and per-model aggregates as JSON without contacting OpenAI.

```sh
dsh-chatgpt-connect usage
dsh-chatgpt-connect usage --days 30 --account work
dsh-chatgpt-connect usage --format csv --days 7 > usage.csv
```

**Compare models** sorts by tokens, requests or completion P95. Today and 7 days compare the current partial period with the preceding full UTC period. A 30-day comparison would exceed retention. Success excludes cancellations. Model downloads contain only that model's aggregate. P50 and P95 are inclusive histogram upper bounds in milliseconds for completed attempts recorded from v0.23 onward. First text needs an observed text event. Check n, especially below 20. Earlier averages cannot reconstruct percentiles. Usage backups now include optional histogram rows. Older clients may reject these backups.

When a local usage write fails, the plugin retries once for SQLite lock errors only. It never resends the model request. The running profile reports potentially missing requests on the next successful usage refresh. The warning resets on profile restart or local usage deletion. CLI checks report failures on stderr. Random local receipt IDs prevent duplicate accounting and expire with their daily totals. Receipts are excluded from backups.

Collapsed settings load a summary for filters and warnings. Expand for distributions, comparisons and contributors. Run `npm run benchmark:usage` for a synthetic 15,000-attempt SQLite read benchmark.

**Local budgets** lets you set token and request warnings for the UTC day and the last seven UTC days including today, independently of the display period. Warnings start at 50%, 80% and 100%. The top contributor uses the budget window. Estimated crossing times use the average over seven preceding UTC days with at least three active days. Daily estimates stop at midnight. Seven-day estimates drop the oldest day each midnight and cover at most seven calendar days. No estimate appears when history is sparse or no crossing is projected. Leave a field blank to disable its warning. These thresholds never block requests, switch models or change accounts. Clearing usage keeps limits and presets. Forgetting the registration removes its limits, presets and catalog history.

CSV exports have separate day and model rows. Each group describes the same requests. JSON includes budget progress and timing samples. Review model IDs before sharing. Per-model failure percentage divides failed attempts by all requests, with rate limits and cancellations counted separately. Estimated tokens/s divides reported output including reasoning by time after first text, using only completed attempts with both measurements and a positive interval since v0.18. Latency and speed are workload dependent.

Counts start with v0.13.0 on this device. Each inference attempt counts once, including model tests and separate calls in a tool loop. Catalog reads, sign-in, mock responses and rejected local inputs do not count. Completed streams include output-limit stops. HTTP 429, other failures and cancellations have separate counters. Average elapsed time covers the request and stream across all outcomes.

Total tokens equal uncached input plus cached input plus output. Reasoning is included in output. Cached input percentage uses all reported input as its denominator. Missing usage is excluded from token sums. These local figures cannot determine subscription balance or cost. Interrupted processes and unavailable storage can leave gaps.

The local preferences database stores daily aggregates by registration and model with no prompts, responses, image data or credentials. Profiles sharing a registration share the history. Reads and writes prune days older than the 30-day window. Sign-out retains history. **Clear history** removes all periods for the current registration. Forgetting the registration also clears its history.

### Model suggestions by task

Open **Model suggestions by task** in ChatGPT settings. The panel compares up to three visible models over the period selected under **Local usage**. It never switches your chat model or runs a probe. Choose a request type and input range to compare similar tasks. Request type distinguishes text, tools offered, a tool call or a tool result turn, image input, image with tool activity and explicit connection checks. Reported input includes cached tokens. The bins are below 4,096, below 32,768, larger inputs and unknown size.

- **Fast response** requires three measured generation samples and compares mean time to first text plus estimated time for 100 output tokens at observed throughput.
- **Long coding sessions** favors passed tool checks, then completion history and effective context. **Image analysis** requires usable image input and favors passed text checks. A text check does not verify vision quality.
- **Reliability first** ranks by (completed + 1) / (non-cancelled + 2), then fewer rate limits as a fraction of requests and more recent completion. The displayed rates are raw. **Large context** prioritizes the effective context window, then completion history.

Checks, cancellations and unclassified pre-0.31 history are excluded from ranking but retained in usage totals. Fewer than 20 samples, mixed groups, unknown input size or a recording warning limit confidence. These observations do not measure intelligence, code quality or remaining plan allowance. Workload aggregates share the 30-day UTC retention period. New usage backups and presets with requirements may require 0.31 or later to restore.

Preset requirements filter candidates by minimum context after applying the preset, image input and a passed tool check. Preferred reasoning effort and speed or reliability influence the order. Selecting an alternative opens the preset editor. Review the target and save explicitly. Changing effective settings invalidates old checks.

### Screenshots and model settings

In ChatGPT Connect settings, expand **Model settings** under a model. Enter a smaller context window in tokens or select a supported reasoning level, then choose **Apply**. The window guides Harness context management. An explicit turn effort takes precedence. **Reset** restores the account catalog defaults. Preferences follow the registration across profiles and survive sign-out. Forgetting the registration removes them. Active settings panels check for external edits every two seconds. Idle profiles back off to 15 seconds and recheck on cached model use after two seconds. Visible settings panels share that check through a cancellable revision request. Hidden panels stop waiting and check again when visible. The registration revision is independent of the six-hour server catalog cache. Local edits reuse the loaded catalog. Sync first if a newly opened profile has no model metadata. Unsupported saved values are ignored after a catalog change.

Only models explicitly listing `image` in `input_modalities` get the Images label. Attach PNG, JPEG or WebP screenshots to a user message. Harness can replace images with text on text-only routes. The adapter rejects unsupported retained images and sends no image bytes for offloaded entries. It reads normalized variants from the Harness attachment service and embeds them inline in the request. Active images in history are sent again on later turns and can consume plan allowance. There is no image generation or separate file upload.

Local limits are 8 image occurrences, 16 MiB combined base64 and 4 MiB per encoded variant before base64. The longest requested side is 2048 pixels. Harness can offload oldest occurrences when a request exceeds the combined limits. The context meter estimates one token per 32 × 32 pixel patch. Server usage remains authoritative. See [OpenAI image inputs](https://developers.openai.com/api/docs/guides/images-vision).

The Ubuntu integration suite runs the actual DSH agent loop twice, using native and PTC execution with deterministic local model responses. It checks that the board is hidden with teamwork off, then enables teamwork, writes and reads a temporary file, edits it, runs `cat probe.txt` and checks the contents. A child agent claims and completes the parent's board task. The parent receives its completion message. The test sets workspace-write only in disposable profiles. The test scripts are excluded from the installed bundle. Real account access, model decisions, other operating systems and live browser authorization remain unverified.

### Connection diagnostics

Open **Settings → ChatGPT → Run diagnostics**. It checks plugin activation, host integration, live provider registration, OS keyring access, sign-in and model discovery. Copy diagnostics includes the OS family, architecture, Node version, plugin version, DSH runtime version and support status, check states, public error code and model count. Review the bilingual recovery hint before retrying. The settings page and CLI use the same public codes. Direct API errors and authorization URLs stay out of the report.

In a checkout, install dependencies first. In an installed profile, run its `node_modules/.bin/dsh-chatgpt-connect` executable with the arguments below. Use the matching trusted DSH installation on PATH or set DSH_ROOT to its package directory.

```sh
dsh-chatgpt-connect doctor
dsh-chatgpt-connect doctor --json
dsh-chatgpt-connect models
```

The CLI checks DSH installation, declared version compatibility and the profile bundle list. A configured provider still needs the running web check to confirm activation. The provider is unknown in a source checkout. The doctor exits with status 1 on a failed check. The doctor and model list may refresh a session and retrieve the catalog. Neither runs inference.

### Optional live checks

Select a visible ID from the model list. These commands consume plan allowance. The first sends one synthetic text request. The second sends up to two requests and returns a random marker for one simulated tool call. It never executes model-generated code. Neither reads workspace content or changes the selected chat model.

```sh
dsh-chatgpt-connect test --model <id>
dsh-chatgpt-connect test --model <id> --tool
```

From source use `npm run doctor`, `npm run models`, and `npm run test:model -- --model <id> [--tool]`. These replace the disposable Phase 0 probe and model-specific live script. The checks share the production adapter's catalog, payload, decoder and tool validation. See the [model and inference guide](https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference) and [preview limitations](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations).

### Manage an account

From the source checkout after installing dependencies, run one command at a time.

```sh
npm run auth -- login --browser
npm run auth -- status
npm run auth -- logout
```

Use `--browser` for the OS default browser or `--firefox` for Firefox (systemd on Ubuntu, Firefox on PATH on Windows). Omit both flags to open the printed authorization URL manually in a browser on the same machine. Use a private terminal. Do not share the URL, callback, tokens or codes. Choose the intended workspace and grant plan usage only if permitted. A successful callback still needs identity, permission and storage checks. Wait for connected=true in the CLI. The business field reports whether the verified identity contained a recognized Business claim. A false value leaves the plan unconfirmed. Expiry uses Unix milliseconds.

For a packaged installation, the corresponding executable is `$DSH_HOME/profiles/demo/node_modules/.bin/dsh-chatgpt-connect` with the same arguments. Replace demo with the installed profile name. Harness surfaces can also call the registered `dsh-chatgpt-connect/<account-id>` OAuth flow. Its only Harness record is a static OS-keyring reference. Check session status through the CLI, since a reference may outlive a login.

### Windows preview

Sign-in and plan approval were verified manually on Windows with Harness 0.3.0-rc.4. From PowerShell in the archive directory, compare the hash against SHA256SUMS before installing into a separate profile.

```powershell
Get-FileHash .\0disoft-dsh-chatgpt-connect-0.46.1.tgz -Algorithm SHA256
dsh.cmd plugin --profile demo add "$PWD\0disoft-dsh-chatgpt-connect-0.46.1.tgz"
```

Run the installed profile CLI via its `.cmd` shim. Set DSH_ROOT to the installed @deepseek-ai/dsh package directory if using a custom launcher. The web doctor inspects the running DSH LLM module. The CLI also checks that the CLI package and LLM versions match.

Windows registrations over 1,000 UTF-8 bytes use authenticated encrypted parts in Credential Manager. The primary entry holds the decryption key and switches only after all new parts are stored. A crash may leave unused ciphertext. The encoded payload limit is 64,000 base64 characters. Older builds cannot read split entries. Sign out using this version before downgrading on Windows. See [platform checks](docs/compatibility.md).

Deleting an account invalidates saved CLI selections for that registration. Use `account use <id>` or `account reset` to resume. An explicit `--account <id>` still works.

### Settings transfer and update checks

```sh
dsh-chatgpt-connect backup settings.json --account work
dsh-chatgpt-connect restore settings.json --account work
dsh-chatgpt-connect restore settings.json --account work --apply
dsh-chatgpt-connect check-update
```

Preset descriptions are included in backups. Older readers can reject files containing the new optional description field. Keep a prior backup for downgrades. The first restore previews counts. By default, applying replaces the destination alias, favorites, model settings, presets and local budgets in one transaction. Choose the destination explicitly and back it up first. Sign in separately. Existing recent selections, CLI overrides, catalog history and credentials stay on each device. Model overrides remain subject to the destination catalog. Version 1 files are plain JSON up to 8 MiB. Keep names and preferences private. Backup refuses to overwrite existing files.

### Settings backup and restore in Harness

Open **Settings → ChatGPT → Settings backup and restore** while connected. Download all settings as private JSON, optionally including local usage. To restore, select a file and sections. Web defaults to merge, keeping existing values. Replace can delete items, including all entries in an empty section. Usage requires explicit replacement. Preview the counts and catalog warnings before applying. Missing or incompatible settings may still be saved. Review them before use.

To copy, open the destination profile and select another registered account as the source. Copies exclude aliases, credentials and usage. If a preview becomes stale, preview again.

The panel can preview and undo the latest web or CLI restore for the active account. History stores changed sections in local SQLite for up to five restores per account. Entries expire after seven days and are pruned on history access or a new restore. Editing a restored section blocks undo to protect later work. Clearing usage removes snapshots containing usage. Forgetting an account removes its history. Downloaded files remain under your control.

### Selective restore

```sh
dsh-chatgpt-connect restore settings.json --account work --only presets,budget --merge
dsh-chatgpt-connect restore settings.json --account work --only presets,budget --merge --apply
dsh-chatgpt-connect restore history.json --account work --only usage --include-usage
```

- Choose comma-separated sections from `alias,favorites,models,presets,budget,usage`. Without `--merge`, each selected section is replaced, including deletions when the source is empty.
- `--merge` fills an empty alias, appends missing favorites in backup order and adds missing model IDs, preset names and individual budget limits. Existing values win. A merge exceeding 32 presets fails before writing.
- Check `selected` and `changes` for additions, changes, removals, retained conflicts and order-only changes. The top-level favorites, models and presets counts describe the source. Usage counts are requests before and after replacement and expired requests excluded. Previews omit settings values. Apply recalculates against current data in one transaction.
- Usage is replace-only. When using `--only`, list `usage` and pass `--include-usage` together. The entire file must validate even for a partial restore.

Add `--include-usage` to both backup and restore to replace usage with the saved aggregates still within the last 30 UTC days. Without that flag on restore, existing usage is preserved even when the file includes it.

Only an explicit `check-update` contacts the project's public GitHub release API and market index. It compares stable versions, checks the expected release assets and pinned source and shows a release notes link plus host compatibility. A missing or inconsistent release produces an error. It sends no account identifiers and installs nothing. Verify the downloaded checksum separately.

### Storage and recovery

- The OS keyring holds the registration and current access and refresh tokens. The ID token is verified and discarded. On Linux an unlocked Secret Service is required. There is no plaintext or kernel-memory fallback. Verified on Ubuntu. Other platforms and their keyring size limits remain unverified.
- Profiles with the same account ID under one home directory share a registration. Changing DSH_HOME alone does not isolate credentials. A stable random host ID and one empty SQLite lock file per account ID live under `~/.config/dsh-chatgpt-connect`. Preserve the host ID while using a registration.
- In account and profile modes the background check starts after one minute. Healthy sessions schedule the next check by token renewal (two minutes before expiry) and catalog expiry, with a maximum interval of three minutes. Failures back off from 15 seconds to five minutes. The settings panel pauses polling while hidden. Status and access also check on demand. A process lock serializes rotation. Temporary service failures preserve the session. Terminal errors clear the unusable tokens and require sign-in.
- Logout attempts revocation, then removes local tokens while retaining the issued client ID and a subject digest for reauthorization. Run `npm run auth -- forget` to also remove the local registration when retiring that registration. If revocation is unconfirmed, disconnect the app in ChatGPT settings. Removing a package alone does not revoke authorization.
- Sign-in times out after ten minutes. Retry with a fresh login command. No Codex credentials or environment API keys are consulted.

See OpenAI's [sign-in](https://developers.openai.com/siwc/token-sharing-open-source/sign-in), [session](https://developers.openai.com/siwc/token-sharing-open-source/profiles-and-sessions) and [recovery](https://developers.openai.com/siwc/token-sharing-open-source/errors-and-recovery) guides.

### From a source checkout

Run `npm ci --ignore-scripts`, then `npm run verify` with Node 26.15+ or 24.24, the trusted DSH CLI, pnpm and tar on PATH. Tested on Ubuntu with Node 26. The suite checks types, unit and loopback HTTP fixtures, the installed PTC transport, packaging and a real disposable profile. The profile gets its own DSH_HOME and is removed after the CLI installs, boots and uninstalls the archive. No ChatGPT login is needed. Use `npm run bundle` to rebuild the tarball alone.

Run `TEST_KEYRING=1 npm run verify` for the Ubuntu integration suite. This creates a disposable OS-keyring entry and exercises the packaged CLI, cancellation, a local signed OAuth fixture, refresh, account-specific discovery, streamed Astra output and revocation inside a temporary profile. The fixture intercepts HTTP in the isolated test process only. Neither suite exercises a real OpenAI account.

### Manual testing with an isolated profile

Keep the archive in a stable location while the test profile references it.

```sh
export DSH_HOME="$(mktemp -d)"
dsh plugin --profile demo add "$PWD/0disoft-dsh-chatgpt-connect-0.46.1.tgz"
dsh --profile demo --dump-config
```

For an offline text probe, add this override to the test profile's cordis.patch.yml under $DSH_HOME/profiles/demo. The smoke test performs the same check automatically.

```yaml
- id: chatgpt-connect
  config:
    mode: mock
```

Only `chatgpt-connect-mock` is available in this mode. Remove the override before running `dsh plugin --profile demo remove @0disoft/dsh-chatgpt-connect`. The bundle relies on the host's LLM module. The compatibility matrix tracks tested versions separately from the installation minimum. Missing registry methods, conflicting route IDs and unsupported modes disable registration with a diagnostic.

## Developer tools

The remaining commands are for the repository checkout. They are excluded from the installable package. The live test is separate from the offline verification suite.

## Reproduce locally

Use Node 22.18+ with TypeScript stripping enabled. Tested on Linux with Node 26.15.0.

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run inspect:dsh
```

The first two checks after installation require no account. The last command imports code from a trusted local npm installation of DSH. Set DSH_ROOT to its package directory if the dsh binary is outside PATH or uses a wrapper. The diagnostic uses version-specific internal paths, a minimal fake host and a mocked HTTP transport. It never executes a model-generated program.

## Upgrade verification

To test a scoped 0.23.0 archive, set `PREVIOUS_BUNDLE` to its absolute path and run `TEST_KEYRING=1 npm run verify:release` on an Ubuntu desktop with Chrome, an unlocked keyring and the matching DSH installation. This checks upgrade, rollback and reinstall with a disposable registration. Keep earlier archives available until rollback is no longer needed. Older unscoped development builds require the manual migration described above.

## Performance checks

Run `npm run benchmark` for the offline workload. On a desktop with an unlocked keyring, `npm run benchmark -- --keyring` uses an isolated, temporary registration. No live account, user files or inference service are needed. The workload counts credential reads, catalog requests and inference sends. It also measures local cancellation against an 80 ms simulated lookup, serialization of 128 tool results and sampled JS heap growth while processing 65,536 text deltas. Heap samples after garbage collection measure retained data, not peak process memory or network performance.

Preparation may reuse model metadata. Dispatch verifies the live session and model again, and concurrent calls share an in-flight credential read. One cancelled observer can leave a catalog request while other observers continue. Only the final cancellation aborts the shared network request. An already started OAuth rotation finishes independently to protect the saved grant.
