# Phase 6 qualification

Tested on Ubuntu x64 on 2026-12-12. Package dsh-chatgpt-connect-0.6.0-alpha.1.tgz has SHA-256 `67e551bc01ad8dcb729d8594f71db8ead8ccbef96e5d4c87846c413ef7ffa169`.

| Harness | Node | Tests | Disposable profiles |
| --- | --- | --- | --- |
| 0.2.2-rc.5 | 26.15.0 | 87 passed, 0 skipped | Native, PTC, mock, uninstall, reinstall and Chrome passed |
| 0.3.0-alpha.1 | 24.24.0 | 87 passed, 0 skipped | Native, PTC, mock, uninstall, reinstall and Chrome passed |

The installed CLI remains on 0.2.2-rc.5. The alpha CLI ran separately. Both suites used synthetic model and identity responses with real local tool execution and disposable Secret Service entries. On 0.2.2-rc.5, the lifecycle test also upgraded the 0.5.0-alpha.1 bundle and rolled back, checking the profile patch, bundle list and keyring sentinel.

## Recovery and security

- A 401 triggers a renewal check for the rejected token. Only model discovery retries once. A session change rejects the retry. The adapter never replays inference.
- Transient refresh failures preserve the registration. Terminal errors clear unusable tokens. Logout reports unconfirmed remote revocation.
- The settings handler checks loopback, authenticated browser ownership, origin and POST headers. It rejects API authorization headers and cross-site requests. An unauthenticated request to the installed server returned HTTP 401.
- The host ID is published atomically and checked for valid UUID format. SQLite coordinates renewal without storing grant data. Plugins under one OS user share that user's trust boundary.
- npm audit reported zero known vulnerabilities in the lockfile. This check covers dependencies only.

## Local launch

The dedicated DSH_HOME keeps the existing web profile untouched. The current session uses the user service dsh-chatgpt-connect-web. No login startup job was added. After a reboot, start the same profile in a private terminal.

```sh
DSH_HOME="$HOME/.local/share/dsh-chatgpt-connect/harness" dsh web --host 127.0.0.1 --port 3081
```

Keep the versioned tarball in the releases directory. Before uninstalling, use Settings → ChatGPT → Forget account if you want to revoke the credentials shared with the CLI. Stopping the server leaves them intact.

## Remaining validation

Business consent, account-specific model visibility and live Astra inference require user sign-in. The Windows and macOS jobs are configured but unexecuted. Native keyring limits on those systems remain unverified. No release was published.
