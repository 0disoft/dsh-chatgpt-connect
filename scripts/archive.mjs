import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
export function checkArchive(archive) {
  const list = execFileSync("tar", ["tzf", archive], { encoding: "utf8" })
    .trim()
    .split("\n")
    .sort();
  assert.deepEqual(list, [
    "package/LICENSE",
    "package/README.md",
    "package/cordis.patch.yml",
    "package/dist/account.js",
    "package/dist/auth.js",
    "package/dist/backup-format.js",
    "package/dist/backup.js",
    "package/dist/browser.js",
    "package/dist/budgets.js",
    "package/dist/catalog-cache.js",
    "package/dist/catalog-projection.js",
    "package/dist/catalog-session.js",
    "package/dist/catalog-source.js",
    "package/dist/catalog.js",
    "package/dist/check.js",
    "package/dist/cli.js",
    "package/dist/client.js",
    "package/dist/contract.js",
    "package/dist/database.js",
    "package/dist/doctor.js",
    "package/dist/errors.js",
    "package/dist/export.js",
    "package/dist/harness.js",
    "package/dist/hosts.json",
    "package/dist/http.js",
    "package/dist/images.js",
    "package/dist/index.js",
    "package/dist/latency.js",
    "package/dist/locale.js",
    "package/dist/meter.js",
    "package/dist/model-checks.js",
    "package/dist/operations.js",
    "package/dist/panel.js",
    "package/dist/payload.js",
    "package/dist/platform.js",
    "package/dist/preferences.js",
    "package/dist/refresh.js",
    "package/dist/registry.js",
    "package/dist/responses.js",
    "package/dist/restore.js",
    "package/dist/settings.js",
    "package/dist/signin.js",
    "package/dist/stream.js",
    "package/dist/switch.js",
    "package/dist/timing.js",
    "package/dist/tools.js",
    "package/dist/transport.js",
    "package/dist/update.js",
    "package/dist/usage-period.js",
    "package/dist/usage.js",
    "package/dist/vault.js",
    "package/dist/web.js",
    "package/dist/windows.js",
    "package/docs/es.md",
    "package/docs/fr.md",
    "package/docs/hi.md",
    "package/docs/ko.md",
    "package/docs/zh-Hans.md",
    "package/icon.svg",
    "package/package.json",
  ]);
  for (const entry of list) {
    const content = execFileSync("tar", ["xOf", archive, entry]);
    assert.ok(
      content.equals(readFileSync(entry.slice(8))),
      "Archive mismatch " + entry,
    );
  }
}
