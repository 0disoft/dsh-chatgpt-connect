#!/usr/bin/env bash
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
test -n "$CANDIDATE"
export PROBE_DIR
PROBE_DIR="$(mktemp -d)"
trap 'rm -rf "$PROBE_DIR"' EXIT
git archive HEAD | tar -xf - -C "$PROBE_DIR"
cd "$PROBE_DIR"
npm ci --ignore-scripts
npm run check
npm test
node scripts/discover.mjs --prepare
npm run check
npm install --global --allow-scripts=pnpm pnpm@12.29.0
npm install --global --ignore-scripts "@deepseek-ai/dsh@$CANDIDATE"
test "$(dsh --version)" = "$CANDIDATE"
printf '%s' "$(openssl rand -hex 16)" | gnome-keyring-daemon --unlock --components=secrets
export TEST_KEYRING=1
npm run inspect:dsh
npm run bundle
node scripts/smoke.mjs
node scripts/browser.mjs
node scripts/market.mjs --candidate --probe
