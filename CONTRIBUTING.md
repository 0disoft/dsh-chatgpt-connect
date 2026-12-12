# Contributing

Use Node 24 or 26 and run `npm ci --ignore-scripts`, `npm run check`, `npm test` and `npm run bundle`. Include regenerated dist files with source changes. Add any new shipped module to scripts/archive.mjs. Keep credentials, real prompts, OAuth redirects and raw server responses out of fixtures.

For a new Harness version, inspect the installed API, adapt src/plugin/harness.ts and src/inspect.ts, and update the manifest, peer range, lockfile, workflow matrix and [compatibility notes](docs/compatibility.md) together. Add regression tests for both host paths. Start with experimental status and run the [qualification procedure](docs/release.md). Avoid widening the version range beyond tested builds.

Report the OS, Node and DSH versions, public diagnostic codes, and minimal synthetic reproduction steps. Do not share browser cookies or keyring exports. Release and publication require separate maintainer decisions.
