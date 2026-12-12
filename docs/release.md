# Release procedure

## Local qualification

Require two consecutive browser passes per host. The fixture signs synthetic grants and uses loopback responses. A failed pass logs only recent account operation names, timestamps and response status. Keep failures visible even when a later run passes. Record live sign-in and model access separately as unverified until explicitly tested with an authorized account.

Keep the full Git history. Install the exact Harness CLI and pnpm, use an unlocked desktop keyring and Chrome, then run the following for each supported CLI. The upgrade suite rebuilds pinned prior packages with lifecycle scripts disabled. No registry publication occurs.

```sh
npm ci --ignore-scripts
TEST_KEYRING=1 npm run verify:release
TEST_KEYRING=1 npm run upgrades
npm run release:check -- v0.24.1
npm run release:check -- v0.24.1 --verify
node scripts/market.mjs --candidate
```

Review the allowlist, lockfile, git diff and release notes. Commit source and generated dist together. The release tag must point at this source commit. A separate local index commit is optional. To prepare it, run the following from the clean source commit.

```sh
npm run release:check -- v0.24.1 --stage
node scripts/market.mjs --head
git diff -- market/index.json
```

## GitHub

Protect release tags and the github-release environment with required reviewers. Only authorized maintainers should create a tag or push changes. When authorized, push the source to main and its matching tag. Dispatch Release on that tag and repeat its exact name. The checks run before the write job. The job requires main to match the tagged tree except for the expected index update. It validates archive content, creates SHA256SUMS, checks downloaded assets, pushes only the pinned index, then installs the downloaded archive in a disposable profile.

If a protected branch rejects the push, submit the generated index as a reviewed change. Rerun against the same tag after merging. Existing assets must match byte for byte. Investigate any mismatch and use a new version for corrections. A market-only commit may follow the source commit. Never retarget a released tag.

## npm remains disabled by default

The GitHub release workflow has no npm publish step. Leave APPROVED_NPM_TAG unset. Before enabling publication, confirm package ownership, first-publish eligibility and repository identity. Configure the npm trusted publisher for this repository, workflow npm.yml and environment npm-production. Require reviewers, prevent self-review and limit the environment to protected tags. Use a GitHub-hosted runner with npm 11.5.1 or newer. Do not configure a fallback publication token.

Only after approval, set the repository variable APPROVED_NPM_TAG to the exact version tag, dispatch Approved npm publication on that tag and confirm the tag. The job validates the published GitHub assets against the tag before using OIDC. Clear the variable after the run. A failed post-publication check requires inspecting the registry before taking further action.

See [npm trusted publishers](https://docs.npmjs.com/trusted-publishers/) and [GitHub environment protection](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).

## Offline performance checks

Run `npm run benchmark` on an idle machine. The history P95 uses 20 serializations after two warmups. Cancellation P95 measures interruption of an in-flight catalog lookup. The SQLite checks cover 16 parallel adapter calls and 120 writes from three child processes including startup. Each of five fresh image workers measures eight synthetic 1.5 MiB variants with a 5 ms read delay. Peak growth is process peak RSS minus RSS before preparing the images. Compare medians on the same OS and Node version. This workload excludes network, model inference and actual image resizing.

Both delivery workflows compare the exact tag commit, two release asset names, GitHub SHA-256 digests, checksum file and a freshly packed archive. The release job reads the index from the fetched main commit, returns to the tag and installs both the archive and the pinned Git target in separate profiles. It compares installed runtime files against the tagged tree. A failure after publication requires investigating the existing tag and assets before resuming. The npm workflow also checks the pin on main before publication.

For a local rehearsal, run `node scripts/delivery-test.mjs` after generating SHA256SUMS. At the source commit with its index staged, run `node scripts/install-check.mjs . "$(node scripts/market.mjs --head)" --local`. This uses the local Git repository as the transport. It leaves the actual GitHub transport for the release job. The approved npm job checks registry integrity against the published archive.
