# DSH ChatGPT Connect

An independent MIT-licensed plugin for DeepSeek Harness. Connect one ChatGPT account, discover its available models and use streamed text and tools in native or PTC mode.

**Alpha** · Live Business sign-in and Astra access remain unverified. Your workspace must allow plan access. Model availability depends on the account. This project has no affiliation with OpenAI or DeepSeek.

## Install

Use a supported DSH version on a local desktop with an unlocked OS keyring. Start with a separate profile. Choose one installation method.

- **Plugin market** — Enable **Plugins → Experimental plugins → Custom plugin indexes**. Open **Discover → Add index source**, paste the URL below, then select **ChatGPT Connect** and review the pinned Git revision before installing.

```text
https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json
```

- **Release archive** — Download the tarball and SHA256SUMS from [GitHub Releases](https://github.com/0disoft/dsh-chatgpt-connect/releases/tag/v0.7.0-alpha.1). Keep both in the same permanent directory. From that directory on Linux, run

```sh
sha256sum -c SHA256SUMS
dsh plugin --profile web add "$PWD/0disoft-dsh-chatgpt-connect-0.7.0-alpha.1.tgz"
```

Restart the profile, open **Settings → Models → ChatGPT**, sign in and sync models. Select a model on the `chatgpt-connect` route. The built-in `openai-codex` route uses separate configuration.

The package name is **@0disoft/dsh-chatgpt-connect**. The unscoped npm package belongs to a different project. If your profile has our older local development bundle, remove that bundle before installing the scoped version. The keyring and registration location stay the same. To uninstall, forget the account first if you want to remove its credentials, then run `dsh plugin --profile web remove @0disoft/dsh-chatgpt-connect`.

## Compatibility and recovery

This alpha registers a separate `chatgpt-connect` route and a browser authorization flow with DeepSeek Harness 0.2.2-rc.5 and 0.3.0-alpha.1. It supports a single account registration per local OS user and host. The default account mode advertises only the visible models returned for the signed-in account. Sign-in does not send an inference request. The optional mock model is for text probes only. The web settings panel supports Korean and English.

### Compatibility policy

The bundle names two tested Harness versions. Keep the existing runtime until the new one passes the same tests. No version exemptions are required. The 0.3 alpha uses authenticated per-browser peers and a different PTC registry. Both versions require a local browser, same-origin POST and an owner session to access account actions.

A rejected access token triggers at most one renewal for that exact registration. Only catalog reads can retry automatically in the adapter. Inference failures return to the caller without a second POST. Check whether a tool produced side effects before retrying an interrupted turn.

Run `TEST_KEYRING=1 npm run verify:release` on a Linux desktop with Secret Service and Chrome. Set PREVIOUS_BUNDLE to the prior compatible tarball path to additionally test upgrading and rolling back, then removing and reinstalling. These tests create disposable profiles. A GitHub Actions workflow covers portable checks on Windows, macOS and Linux when the repository is published. Native keyring and browser tests require a desktop environment and remain separate from hosted CI.

### Web settings

Open **Settings → ChatGPT** or expand **ChatGPT Connect** at the bottom of **Settings → Models**. The web controls require the authenticated local Harness browser on the same machine as the OAuth callback. They are available in account mode. Allow the sign-in tab to open, choose the intended workspace and return to the panel to see the result. Cancel an unfinished attempt before trying again.

- Switch between 한국어 and EN in the ChatGPT section. The browser stores only the plugin language preference. Email is masked before saving, when provided by a new sign-in.
- Refresh status checks the keyring session. Sync models refreshes the catalog without inference. Search matches display names and IDs.
- Test response sends a single synthetic request after confirmation. It may consume plan allowance or credits. The selection is limited to the test and leaves the chat model unchanged.
- Sign out removes local tokens and attempts revocation. Forget account also removes the local registration. These operations affect every profile sharing this account on this computer.

Run `npm run test:web` on Ubuntu with an unlocked Secret Service and Google Chrome (or set CHROME_BIN). It uses an isolated local profile, temporary keyring entry, synthetic account data, a stub sign-in tab and mock network responses. Set UI_PREVIEW to a PNG output path to capture the test panel. The browser suite never submits a real login or model request.

### Model behavior

- Sign-in through the Harness triggers discovery immediately. External CLI session changes are picked up on the next lookup or within the one-minute background cycle. The in-memory catalog is revalidated every six hours. Concurrent lookups share one request. On transient service failure, the last valid catalog for that session can be reused with a one-minute retry interval. Logout and account changes invalidate it.
- Model names, context window and reasoning choices come from the visible catalog. Unknown models and unsupported reasoning choices fail explicitly. No fallback to a different provider or API key is permitted.
- The adapter posts stateless, streamed text requests to the public Responses endpoint. It rebuilds conversation history, maps system instructions to developer messages, and excludes unsupported temperature and output limits. No server-side continuation ID is sent. The adapter reports cached input separately and never echoes raw HTTP errors.
- Each turn sends the current Harness tool definitions as developer `additional_tools`. The adapter maps function calls and text results by call ID. Mock mode stays offline. The disconnected override disables both sign-in and inference.

### Agent execution

Harness owns the file, shell, approval, PTC and delegation services. Choose native or PTC mode and enable teamwork in the host when needed. This plugin does not grant permissions or execute programs. Native mode offers the exact active tool names. PTC supplies the host's `run_code` transport and SDK instructions. The host recomputes available tools for each step.

Argument fragments stream as progress. The adapter verifies the offered name, IDs, object-shaped JSON and final response before closing tool blocks. Parallel calls keep independent argument buffers. A dropped stream cannot finalize an outstanding call. An error result is identified in the next turn. Attachments and hosted OpenAI tools remain outside this text-only implementation.

The Ubuntu integration suite runs the actual DSH agent loop twice, using native and PTC execution with deterministic local model responses. It checks that the board is hidden with teamwork off, then enables teamwork, writes and reads a temporary file, edits it, runs `cat probe.txt` and checks the contents. A child agent claims and completes the parent's board task. The parent receives its completion message. The test sets workspace-write only in disposable profiles. The test scripts are excluded from the installed bundle. Real account access, model decisions, other operating systems and live browser authorization remain unverified.

From the checkout, `npm run models` lists the current account's models without prompting the model. After sign-in, `npm run test:astra` sends **one live request** containing a random marker. It can consume plan allowance or credits. Neither command runs during automated verification. The live test requires gpt-6.3-astra to be visible. The dedicated transport uses an allowlist of request fields to follow the [model and inference guide](https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference) and [preview limitations](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations).

### Manage an account

From the source checkout after installing dependencies, run one command at a time.

```sh
npm run auth -- login --firefox
npm run auth -- status
npm run auth -- logout
```

The Firefox flag uses systemd on Ubuntu. Omit it to open the printed authorization URL manually in a browser on the same machine. Use a private terminal. Do not share the URL, callback, tokens or codes. Choose the intended workspace and grant plan usage only if permitted. A successful callback still needs identity, permission and storage checks. Wait for connected=true in the CLI. The business field reports whether the verified identity contained a recognized Business claim. A false value leaves the plan unconfirmed. Expiry uses Unix milliseconds.

For a packaged installation, the corresponding executable is `$DSH_HOME/profiles/demo/node_modules/.bin/dsh-chatgpt-connect` with the same arguments. Replace demo with the installed profile name. Harness surfaces can also call the registered `dsh-chatgpt-connect/default` OAuth flow. Its only Harness record is a static OS-keyring reference. Check session status through the CLI, since a reference may outlive a login.

### Storage and recovery

- The OS keyring holds the registration and current access and refresh tokens. The ID token is verified and discarded. On Linux an unlocked Secret Service is required. There is no plaintext or kernel-memory fallback. Verified on Ubuntu. Other platforms and their keyring size limits remain unverified.
- The CLI and installed profiles under the same home directory share the same registration. Changing DSH_HOME alone does not isolate credentials. A random host identifier and an empty SQLite lock file live under `~/.config/dsh-chatgpt-connect`. Preserve the host ID while using a registration.
- While the plugin is active outside mock mode, it checks every minute and refreshes within two minutes of expiry. Status and access also check on demand. A process lock serializes rotation. Temporary service failures preserve the session. Terminal errors clear the unusable tokens and require sign-in.
- Logout attempts revocation, then removes local tokens while retaining the issued client ID and a subject digest for reauthorization. Run `npm run auth -- forget` to also remove the local registration before switching workspaces or uninstalling. If revocation is unconfirmed, disconnect the app in ChatGPT settings. Removing a package alone does not revoke authorization.
- Sign-in times out after ten minutes. Retry with a fresh login command. No Codex credentials or environment API keys are consulted.

See OpenAI's [sign-in](https://developers.openai.com/siwc/token-sharing-open-source/sign-in), [session](https://developers.openai.com/siwc/token-sharing-open-source/profiles-and-sessions) and [recovery](https://developers.openai.com/siwc/token-sharing-open-source/errors-and-recovery) guides.

### From a source checkout

Run `npm ci --ignore-scripts`, then `npm run verify` with Node 26.15+ or 24.24, the trusted DSH CLI, pnpm and tar on PATH. Tested on Ubuntu with Node 26. The suite checks types, unit and loopback HTTP fixtures, the installed PTC transport, packaging and a real disposable profile. The profile gets its own DSH_HOME and is removed after the CLI installs, boots and uninstalls the archive. No ChatGPT login is needed. Use `npm run bundle` to rebuild the tarball alone.

Run `TEST_KEYRING=1 npm run verify` for the Ubuntu integration suite. This creates a disposable OS-keyring entry and exercises the packaged CLI, cancellation, a local signed OAuth fixture, refresh, account-specific discovery, streamed Astra output and revocation inside a temporary profile. The fixture intercepts HTTP in the isolated test process only. Neither suite exercises a real OpenAI account.

### Manual testing with an isolated profile

Keep the archive in a stable location while the test profile references it.

```sh
export DSH_HOME="$(mktemp -d)"
dsh plugin --profile demo add "$PWD/0disoft-dsh-chatgpt-connect-0.7.0-alpha.1.tgz"
dsh --profile demo --dump-config
```

For an offline text probe, add this override to the test profile's cordis.patch.yml under $DSH_HOME/profiles/demo. The smoke test performs the same check automatically.

```yaml
- id: chatgpt-connect
  config:
    mode: mock
```

Only `chatgpt-connect-mock` is available in this mode. Remove the override before running `dsh plugin --profile demo remove @0disoft/dsh-chatgpt-connect`. The bundle relies on the host's LLM module. Other DSH releases require a separate compatibility check before changing engines.dsh. Missing registry methods, conflicting route IDs and unsupported modes disable registration with a diagnostic.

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

## Disposable live test

Run `npm run probe` in a private terminal on the same computer as your browser. Open its authorization URL locally. On Ubuntu with systemd and Firefox, `npm run probe -- --firefox` opens a new tab. Do not paste the URL or callback into chat or logs. Choose the intended workspace and authorize plan use only if permitted. The callback expires in ten minutes.

Approval permits a model-list request and up to two small Astra inference requests, which can consume allowance or credits. Only synthetic text and a mock tool schema are sent. A random marker stands in for the tool result. No project content is sent. The probe stops if the selected account does not list gpt-6.3-astra. It never switches models or falls back to an API key.

The probe saves one opaque host ID under `~/.config/dsh-chatgpt-connect/host-id`. Each run is an independent registration experiment. Tokens are held in process memory only. The probe attempts refresh-token revocation on exit from the authenticated test, including verification failures. Revocation does not remove the app registration. If interrupted or if revocation is unconfirmed, check connected apps in ChatGPT settings and disconnect the test registration. Production must reuse issued client IDs and handle credential rotation separately.

| Signal | Meaning |
| --- | --- |
| LOGIN_TIMEOUT | The loopback listener received no matching callback before expiry. Start a fresh attempt. |
| CONSENT_INCOMPLETE | Authorization declined or callback fields missing. |
| PLAN_NOT_GRANTED | Required inference scopes missing. Check the selected workspace and its policy. |
| business_claim=unconfirmed | The signed identity lacks a recognized Business marker. Confirm the workspace separately. |
| ASTRA_NOT_LISTED | The selected account's visible model list did not contain the target. |
| INFERENCE_HTTP_429 | Request throttled or allowance exhausted. Check usage before retrying. |
| astra_tool_roundtrip=true | Both SSE calls completed and the random marker matched. |
| revocation=confirmed | The revocation endpoint acknowledged the refresh token. |

See [Phase 0 findings](PHASE0.md) for the integration decision and remaining checks.
