# Release procedure

Edit `src/plugin/hosts.json` only after qualifying a new host. The installation minimum in `src/plugin/host-policy.ts` is independent of the test matrix. Run `npm run sync:hosts`, then `npm run check` and `npm run bundle`. Commit the manifests and generated `dist/hosts.json` together. The compatibility workflow reads the same version list. The discovery workflow adds candidates only to a disposable checkout.

## Local qualification

Require two consecutive browser passes per host. The fixture signs synthetic grants and uses loopback responses. A failed pass logs only recent account operation names, timestamps and response status. Keep failures visible even when a later run passes. Record live sign-in and model access separately as unverified until explicitly tested with an authorized account.

Keep the full Git history. Install the exact Harness CLI and pnpm, use an unlocked desktop keyring and Chrome, then run the following for each supported CLI. The upgrade suite rebuilds pinned prior packages with lifecycle scripts disabled. No registry publication occurs.

```sh
npm ci --ignore-scripts
TEST_KEYRING=1 npm run verify:release
TEST_KEYRING=1 npm run upgrades
npm run release:check -- v0.50.0
npm run release:check -- v0.50.0 --verify
node scripts/market.mjs --candidate
```

Review the allowlist, lockfile, git diff and release notes. Commit source and generated dist together. The release tag must point at this source commit. A separate local index commit is optional. To prepare it, run the following from the clean source commit.

```sh
npm run release:check -- v0.50.0 --stage
node scripts/market.mjs --head
git diff -- market/index.json
```

## GitHub

Restrict release tags to repository administrators. The single-maintainer release process uses explicit tag confirmation. Add independent environment reviewers when another maintainer is available. Only authorized maintainers should create a tag or push changes. When authorized, push the source to main and its matching tag. Dispatch Release on that tag and repeat its exact name. The checks run before the write job. The job requires main to match the tagged tree except for the expected index update. It validates archive content, creates SHA256SUMS, checks downloaded assets, pushes only the pinned index, then installs the downloaded archive in a disposable profile.

If a protected branch rejects the push, submit the generated index as a reviewed change. Rerun against the same tag after merging. Existing assets must match byte for byte. Investigate any mismatch and use a new version for corrections. A market-only commit may follow the source commit. Never retarget a released tag.

## Automatic npm publication

Dispatch **Release** on a protected stable version tag and confirm the exact tag. This approves both GitHub and public npm publication. A push alone does not publish. For example, after pushing the matching source and tag, run:

```sh
gh workflow run release.yml --ref "$tag" -f confirm="$tag"
```

Once compatibility, GitHub assets, the market pin and both installation paths pass, the publish job runs on a GitHub-hosted runner in the tag-only `npm-production` environment. Keep the npm trusted publisher for `@0disoft/dsh-chatgpt-connect` bound to repository `0disoft/dsh-chatgpt-connect`, workflow `release.yml`, environment `npm-production`, with direct publish enabled. Only the publish job requests an OIDC token. No npm secret or per-release repository variable is needed.

The job compares the archive with the source tag, then publishes with provenance and polls npm for up to 30 checks at 10-second intervals. It verifies the SHA-512 integrity, latest tag and installed CLI. If publication is interrupted, inspect npm before rerunning the failed job. A matching version is verified without republishing. A conflicting digest or newer latest stops the job. Tags created before this workflow was added retain their original release behavior.

See [npm trusted publishers](https://docs.npmjs.com/trusted-publishers/) and [GitHub environment protection](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).

## Offline performance checks

Run `npm run benchmark` on an idle machine. The history P95 uses 20 serializations after two warmups. Cancellation P95 measures interruption of an in-flight catalog lookup. The SQLite checks cover 16 parallel adapter calls and 120 writes from three child processes including startup. Each of five fresh image workers measures eight synthetic 1.5 MiB variants with a 5 ms read delay. Peak growth is process peak RSS minus RSS before preparing the images. Compare medians on the same OS and Node version. This workload excludes network, model inference and actual image resizing.

Both delivery jobs compare the exact tag commit, two release asset names, GitHub SHA-256 digests, checksum file and a freshly packed archive. The release job reads the index from the fetched main commit, returns to the tag and installs both the archive and the pinned Git target in separate profiles. It compares installed runtime files against the tagged tree. A failure after publication requires investigating the existing tag and assets before resuming. The npm job also checks the pin on main before publication.

For a local rehearsal, run `node scripts/delivery-test.mjs` after generating SHA256SUMS. At the source commit with its index staged, run `node scripts/install-check.mjs . "$(node scripts/market.mjs --head)" --local`. This uses the local Git repository as the transport. It leaves the actual GitHub transport for the release job. The npm job checks registry integrity against the published archive.

### Usage baseline for 0.47.0

On Ubuntu 26.04.1 x64 and Node 26.15.1, the local run of `node scripts/usage-benchmark.mjs` measured 35.09 ms for summary and 67.83 ms for detail (median of 31 samples after five warmups). The fixture uses an isolated migrated SQLite database, 15,000 attempts over 30 days, 100 models and two advisor slots. A concurrent build caused substantial variation in an earlier run. Treat these figures as a local reference and repeat on an idle machine before drawing performance conclusions.

### Usage comparison for 0.50.0

Run `node scripts/usage-benchmark.mjs --baseline /absolute/path/to/previous/dist/meter.js` with a trusted 0.49.0 build (commit `3b1d0a1`) and its dependencies. Five alternating rounds on the same fixture yielded 105 samples per version on Ubuntu 26.04.1 x64 with Node 26.15.1.

| Local metric | 0.49.0 | 0.50.0 |
| --- | ---: | ---: |
| SQL prepares for summary followed by detail | 18 | 11 |
| Median time for the pair | 68.844 ms | 42.007 ms |
| Standalone detail p95 | 76.442 ms | 79.655 ms |

The pair took 39% less time at the median. Standalone detail p95 rose 4.2%, close to the 5% limit. System load can affect these local timings.
