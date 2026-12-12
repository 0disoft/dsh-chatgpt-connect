# v0.9.0 performance and compatibility

Measured on Linux x64 with Node 26.15.0 and disposable Secret Service entries. The same benchmark ran three times per build in alternating order, starting with v0.8.0 (4502371). Each entry below is the median of those runs. The transport returns synthetic model data, so these times exclude remote service latency.

| Workload | v0.8.0 | v0.9.0 |
| --- | ---: | ---: |
| Cold call, keyring reads | 4 | 3 |
| Cold call, elapsed ms | 38 | 41 |
| 20 sequential warm calls, keyring reads | 40 | 20 |
| 20 sequential warm calls, elapsed ms | 119 | 89 |
| 16 concurrent warm calls, keyring reads | 32 | 1 |
| 16 concurrent warm calls, elapsed ms | 1219 | 10 |
| Cancel a pending 80 ms model lookup, p95 ms over 20 trials per run | 81.14 | 0.19 |
| Highest sampled retained heap increase, MiB | 4.36 | 1.38 |
| Encode 128 tool results, 4,212,317 bytes, elapsed ms | 12 | 15 |

Only the cold call fetched models. Every call sent one simulated inference POST. Concurrent requests share a live credential lookup inside one catalog. Each subsequent batch checks again. Cancellation measures the time for a caller to stop waiting. A pending OAuth rotation or a lookup with other subscribers may continue.

The stream sample contains 65,536 distinct 16-character deltas. Every 8,192 deltas the benchmark forces GC and records JS heap growth above a pre-stream baseline. This isolates retained text state during streaming. It excludes final assembly, native allocations and consumer buffering. First-call time and history encoding did not improve in this small sample. Wall time depends on scheduling, keyring and machine load.

Run `npm run benchmark -- --keyring` on a desktop with an unlocked keyring. To repeat the comparison, use the same script with each version's dist directory. Without the keyring flag the benchmark uses an in-memory source. CI runs this offline variant and deterministic regression tests cover cancellation, rotation, dispatch and read counts.

DSH 0.2.2-rc.5 and 0.3.0-alpha.1 passed isolated install, Native and PTC tool loops, team tasks, upgrade from 0.8.0, rollback, reinstall and Chrome settings checks. The integration suite used local account and inference fixtures. Live plan access and upstream throughput were not measured.
