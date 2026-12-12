# Compatibility and recovery

| Classification | Harness | Behavior |
| --- | --- | --- |
| Verified | 0.2.2-rc.5 | Browser admission through the connection service and the original image byte target |
| Experimental | 0.3.0-alpha.1 | Authenticated owner peer, separate image target and hard limit |
| Unverified | Any other version | CLI reports the version and exits with status 1. The manifest excludes installation |
| Unsupported | Missing mandatory interfaces | Diagnostic fails or the adapter refuses registration |

The matrix refers to Ubuntu x64 local testing with simulated identity and inference services. The alpha contract can change. Both versions use the current tool projection. Run `npm run inspect:dsh` to exercise the installed PTC transport. Check an arbitrary version without importing its code with `node src/plugin/cli.ts compatibility 0.3.0-alpha.1`.

| Platform | Local qualification | CI gate |
| --- | --- | --- |
| Ubuntu | Secret Service, Chrome, native and PTC | Isolated D-Bus session, keyring and Harness |
| Windows | Pending | Native credential store round trip and rotation |
| macOS | Pending | Native Keychain round trip and rotation |

A runner pass covers that runner only. Check the desktop session and keyring prompts before recommending an OS to users. Live Business authorization and model availability require separate consent.

## Recovery

- **UNAVAILABLE** — Check the selected DSH installation and exact version. Point DSH_ROOT at the trusted CLI package directory if PATH resolution is ambiguous.
- **ROUTE_OCCUPIED** — Review the profile for duplicate registrations of chatgpt-connect.
- **SESSION_CHANGED** — Reopen settings after switching profiles. Check the selected registration before retrying.
- **KEYRING** — Unlock the OS store in the same user session. Never copy secrets to a profile file.
- **LOGIN_REQUIRED** — Sign in through the correct profile. A failed model request requires an explicit retry.
- **Upgrade failure** — Stop the profile, retain its configuration and private data, and install the previous verified archive into the same profile. Restart and check the selected account and model. Do not use Forget for rollback. Named profiles need 0.10 or later. Earlier versions can ignore newer preferences.

The transition suite covers 0.10.0 through 0.13.0. The first version predates aliases. The suite checks compatible alias edits, keyring registration identity, profile patches and survival of newer model settings and usage after rollback and reinstall.
