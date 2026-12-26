# Compatibility and recovery

| Classification | Harness | Behavior |
| --- | --- | --- |
| Verified | 0.2.2-rc.5 | Browser admission through the connection service and the original image byte target |
| Experimental | 0.3.0-alpha.1, 0.3.0-rc.1, 0.3.0-rc.2, 0.3.0-rc.4 | Authenticated owner peer, separate image target and hard limit |
| Unverified | Any other version | The compatibility command reports eligibility separately and exits with status 1 for unverified versions. DSH >=0.2.2-rc.5 can load the plugin subject to runtime API checks. |
| Unsupported | Missing mandatory interfaces | Diagnostic fails or the adapter refuses registration |

The matrix refers to Ubuntu x64 local testing with simulated identity and inference services. Experimental contracts can change. All listed versions use the current tool projection. Run `npm run inspect:dsh` to exercise the installed PTC transport. Check an arbitrary version without importing its code with `node src/plugin/cli.ts compatibility 0.3.0-alpha.1`.

| Platform | Local qualification | CI gate |
| --- | --- | --- |
| Ubuntu | Secret Service, Chrome, native and PTC | Isolated D-Bus session, keyring and Harness |
| Windows | Pending | Native credential store, process restart, Chrome, Native/PTC, upgrades and rollback |
| macOS | Pending | Native Keychain round trip, rotation, Chrome, Native/PTC and upgrades |

A runner pass covers that runner only. Check the desktop session and keyring prompts before recommending an OS to users. Live Business authorization and model availability require separate consent.

When moving to DSH 0.3.0-rc.1, upgrade ChatGPT Connect to 0.27.0 on the previous host first. To roll back to 0.25.0 or 0.26.0, return to a compatible host first. DSH 0.3.0-rc.1 rejects those older plugin manifests.

## Advisor route checks for 0.47.0 and 0.51.0

Ubuntu 26.04.1 x64, Node 26.15.1, DSH 0.4.0-alpha.1. The installed host ran isolated profiles with simulated sign-in and inference. The release matrix still classifies this host as unverified.

| Mode | Tool visible in the registry | Entered request_advice | Feedback in the next main-model request |
| --- | --- | --- | --- |
| Native | Yes | Yes | Yes |
| PTC via run_code | Yes | Yes | Yes |

In 0.51.0 the same Native and PTC probes also check that a successful edit preserves the completed review and exactly one feedback item. Scope observations do not restart the feedback expiry timer.

Reproduce with the test keyring enabled and the bundled plugin using `scripts/smoke.mjs`. The fixture checks the diagnostic trace and the actual messages in the next simulated request. Command Code eligibility is covered by synthetic selections. No live Command Code, ChatGPT plan, Windows or macOS session was tested here.

Diagnostics show the latest review attempt in this plugin instance for up to 30 minutes. Registry exposure alone proves neither execution nor authorization. Until tool entry, the transport and cause of any interruption remain unknown. Delivery means the plugin supplied feedback to the next step. Whether the main model acted on it is a separate question. The explicit temporary file check writes two bytes and removes its private directory. It does not change the host environment.

## Host services

Settings diagnostics inspect the running browser authorization service, attachment reader and profile editor with agent inventory. The standalone CLI cannot see these services. A missing attachment reader leaves text available. The adapter checks the reader again when listing or resolving models and before loading image data. Model permissions and plan access are separate.

On Linux, install DSH outside the temporary directory for PTC tests. A worker with a private temporary directory may fail to load the runtime installed under `/tmp`.

## Recovery

- **UNAVAILABLE** — Check the selected DSH installation and exact version. Point DSH_ROOT at the trusted CLI package directory if PATH resolution is ambiguous.
- **ROUTE_OCCUPIED** — Review the profile for duplicate registrations of chatgpt-connect.
- **SESSION_CHANGED** — Reopen settings after switching profiles. Check the selected registration before retrying.
- **KEYRING** — Unlock the OS store in the same user session. Never copy secrets to a profile file.
- **LOGIN_REQUIRED** — Sign in through the correct profile. A failed model request requires an explicit retry.
- **Upgrade failure** — Stop the profile, retain its configuration and private data, and install the previous verified archive into the same profile. Restart and check the selected account and model. Do not use Forget for rollback. Named profiles need 0.10 or later. Earlier versions can ignore newer preferences.

The transition suite covers 0.10.0 through 0.23.0. The first version predates aliases. The suite checks compatible alias edits, keyring registration identity, profile patches and survival of newer model settings and usage after rollback and reinstall.


## Windows acceptance

Run the Windows workflow on both supported hosts with Git Bash and Chrome installed. Then use a disposable registration on an interactive Windows desktop. Verify default browser login with `login --browser`, model discovery, one approved test request and sign-out. Restart DSH and reboot before sign-out, checking `status` and the selected registration after each restart. Verify removal in Credential Manager without copying any secret values. Mark Windows verified only after these checks. The synthetic CI restart test covers a fresh process, not an OS reboot.

- **ACCOUNT_REMOVED** — Select a connected registration with `account use <id>` or explicitly reset the CLI override.
- **KEYRING_SIZE** — The encoded record exceeds the supported capacity. Avoid exporting tokens. Report only the code and platform.
- **BROWSER_FAILED** — Retry login without a launch flag and open the printed link privately on the same machine.

## Local settings database

Version 0.49 adds the nullable main provider ID to review history in migration 6. Existing records retain their assessments and remain unattributed. Versions that reject schema 6 require a pre-upgrade database copy to roll back. Close all profiles before copying the database and its associated SQLite files. Do not overwrite newer history with a previous copy without saving it first.

On first use v0.16 upgrades the unversioned preferences database in a transaction. Schema 1 adds account-specific revision counters and triggers. Older versions retain their existing tables, and their settings edits still increment revisions. A newer unknown schema raises DATABASE_VERSION on access. Upgrade the plugin instead of deleting the database. Use one OS home per trust boundary.

The adapter and web routes share one lazy connection per profile. Successful attempts update usage and recent models together. A failed attempt updates usage only. If recording fails, the database transaction rolls back and inference is never replayed. Active settings panels check the registration revision every two seconds. Idle profiles back off to 15 seconds and check on cached model access if the last sample is at least two seconds old. A visible panel can send its last revision in the optional `x-connect-since` header on the revision action. It waits up to 15 seconds for a change. Hiding or unmounting the panel cancels the wait. Unversioned requests still return immediately. Server catalog expiry, account changes and explicit sync remain independent.

Version 0.17 adds stream_daily to schema 1. A deletion trigger removes matching timing aggregates whenever any compatible version clears or expires usage_daily rows. Existing positional inserts remain valid. Timing starts before request serialization and excludes model discovery and image preparation.

Version 0.18 adds account-scoped limits, presets, the last two distinct model capability lists and daily throughput samples to schema 1. Older clients retain these settings during rollback. Clearing usage also clears the matching throughput samples through a database trigger. Use v0.18 or later to forget a registration completely, since earlier versions cannot remove the new settings tables. Model history begins with the first successful discovery after upgrade.

Version 0.28 keeps SQLite `user_version` at 1 for older clients. Extension version 2 in `connect_schema` covers the performance and operational tables and local receipts. First open checks the version again under a write lock before applying changes. Later opens perform no schema writes. SQLite retains its existing journal mode. No WAL requirement is imposed on shared or removable filesystems.

Only SQLite busy and locked errors receive a second recording attempt, with a 50 ms busy timeout. A final failure logs the category, elapsed milliseconds and running count without request content. Counts are scoped to the running profile and are not synchronized across processes. Daily deletion and expiry also delete associated receipts.

## Candidate monitoring

The DSH release watch runs Tuesday and Friday at 03:37 UTC. It checks npm distribution tags and versions newer than the latest qualified publication. The six most recent unlisted candidates run in separate Linux jobs. Dispatch an exact unlisted version to check an additional release. The workflow patches the support map only in a disposable archive, runs synthetic contract, sign-in, agent, tool, browser and market probes, and writes a review recommendation. Review the first failed step on failure. The workflow cannot promote a version. Qualify Windows separately and update the test matrix after qualification.

Run `node scripts/discover.mjs` to list candidates without installing them. The synthetic fixtures in `test/fixtures/responses.json` exercise wire parsing offline. They cannot detect changes that have not yet been represented by a fixture or the installed host.

### Web transfers (0.32)

The authenticated settings POST accepts a transfer action with an account-bound JSON body. Backup contents are limited to 8 MiB, with 1 KiB of additional framing. No server paths are accepted. Preview fingerprints include the destination revision, settings, selected source, conflict policy and catalog warnings. Apply recomputes the fingerprint inside the SQLite write transaction. The additional restore_history table uses the existing schema marker. Older releases ignore it and cannot clear its contents on account deletion. Clear registrations on the current version before downgrading if needed.

To simulate the desktop bridge on 0.3.0-rc.4, run `CGPC_DESKTOP_TEST=1 npm run test:web` in the isolated test environment. The fixture removes Origin for desktop plugin calls and checks successful status, login, transfer and logout responses. This does not launch the native app.
