# Changes

## 0.17.0

- Set independent header, first-event, idle and total deadlines for inference.
- Report retry delays and stream failures. Allow one transient catalog retry without replaying inference.
- Show local streaming times and failure stages alongside usage.
- Prepare two images concurrently and encode directly from each byte view.
- Extend offline benchmarks and qualify rollback through 0.16.0.

## 0.16.0

- Shared a versioned preferences database within each profile and combined usage and recent-model writes into one transaction.
- Added local model preference synchronization across running profiles without forcing catalog refresh.
- Split settings handlers, validated the shared request contract and consolidated UI transitions.

## 0.15.0

- Added Windows preview support, including encrypted multi-entry storage for large credentials and Windows integration jobs.
- Added default browser login and shared runtime compatibility diagnostics.
- Invalidated CLI overrides for deleted registrations and extended rollback coverage through 0.14.0.

## 0.14.0

- Centralized Harness compatibility checks, browser admission and image limits. Added an offline version query.
- Added archive verification, checksum generation, guarded release workflows and a separate opt-in npm publication workflow.
- Added four upgrade and rollback paths, native credential store CI checks and Korean setup instructions.

## 0.13.0

Local usage by registration and model, daily history and CLI reports.

## 0.12.0

Screenshot input, model-specific defaults and per-request tool validation.

## 0.11.0

Account dashboard, guarded profile switching, favorites and recent models.

## 0.10.0

Named registrations with isolated credentials and profile selection.
