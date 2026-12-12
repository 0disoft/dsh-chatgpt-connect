#!/usr/bin/env bash
# Run only inside a disposable CI D-Bus session.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
printf '%s' "$(openssl rand -hex 16)" | gnome-keyring-daemon --unlock --components=secrets
export TEST_KEYRING=1
npm run verify
npm run upgrades
node scripts/browser.mjs
