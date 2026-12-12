import type { Catalog } from "./catalog.ts";

export function nextDelay(
  expires: number | undefined,
  catalogDue: number | undefined,
  failures: number,
  now = Date.now(),
) {
  if (failures) return Math.min(300000, 15000 * 2 ** Math.min(failures - 1, 5));
  // Recheck external CLI changes periodically even for long-lived grants.
  const max = expires ? 180000 : 60000;
  return Math.max(
    5000,
    Math.min(
      max,
      expires === undefined ? max : expires - now - 120000,
      catalogDue === undefined ? max : catalogDue - now,
    ),
  );
}

export function watchCatalog(catalog: Catalog, warn: () => void) {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout>,
    failures = 0;
  function schedule(delay: number) {
    if (controller.signal.aborted) return;
    timer = setTimeout(refresh, delay);
    timer.unref?.();
  }
  async function refresh() {
    try {
      const { auth } = await catalog.snapshot(false, controller.signal);
      failures = 0;
      schedule(
        catalog.stale
          ? 60000
          : nextDelay(
              auth?.expires,
              catalog.updated === undefined
                ? undefined
                : catalog.updated + catalogTtl,
              0,
            ),
      );
    } catch {
      if (controller.signal.aborted) return;
      failures++;
      if (failures === 1) warn();
      schedule(nextDelay(undefined, undefined, failures));
    }
  }
  schedule(60000);
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}

export const catalogTtl = 6 * 60 * 60 * 1000;

export function watchPreferences(catalog: Catalog) {
  const timer = setInterval(() => {
    try {
      catalog.syncPreferences();
    } catch {} // A temporary database lock should not stop future checks.
  }, 2000);
  timer.unref?.();
  return () => clearInterval(timer);
}
