# Contributing

Use Node 24 or 26 and run `npm ci --ignore-scripts`, `npm run check`, `npm test` and `npm run bundle`. Include regenerated dist files with source changes. Add any new shipped module to scripts/archive.mjs. Keep credentials, real prompts, OAuth redirects and raw server responses out of fixtures.

For a new Harness version, inspect the installed API, adapt src/plugin/harness.ts and src/inspect.ts, and update the manifest, peer range, lockfile, workflow matrix and [compatibility notes](docs/compatibility.md) together. Add regression tests for both host paths. Start with experimental status and run the [qualification procedure](docs/release.md). Avoid widening the version range beyond tested builds.

Report the OS, Node and DSH versions, public diagnostic codes, and minimal synthetic reproduction steps. Do not share browser cookies or keyring exports. Release and publication require separate maintainer decisions.

## Settings and translations

Keep the existing settings headers in `src/plugin/contract.ts`. Add an action specification, map the validated fields in `domainCommand`, and extend the fixtures in `test/domains.test.ts`. The panel coordinates cancellation and busy state. Model edits live in `settings.ts` and diagnostic views in `panel-views.ts`.

Use a stable key such as `models.sync` in all six `src/plugin/locale-*.ts` files. Keep placeholders identical across languages. Pass numbers directly to the translator and register singular forms in `locale.ts` where needed. Run `node --test test/locale.test.ts` and `npm run test:web` to check translations and mobile layout.
