import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { after, test } from "node:test";

const keyringStub =
  "data:text/javascript," +
  encodeURIComponent(`
  const entries = new Map();
  export class AsyncEntry {
    constructor(service, account) {
      this.key = service + ":" + account;
    }
    async getPassword() {
      return entries.get(this.key) ?? null;
    }
    async setPassword(value) {
      entries.set(this.key, value);
    }
    async deletePassword() {
      entries.delete(this.key);
    }
  }
`);
const hooks = registerHooks({
  resolve(id, context, next) {
    return id === "@napi-rs/keyring"
      ? { url: keyringStub, shortCircuit: true }
      : next(id, context);
  },
});
const { accountActions } = await import("../src/plugin/settings.ts");
const { preferences } = await import("../src/plugin/preferences.ts");
const { Catalog } = await import("../src/plugin/catalog.ts");
after(() => hooks.deregister());

test("accountActions remove supports retry after keyring deletion, clears account_meta on forget failure, and guards rename/active removal", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "acct-actions-"));
  const prefs = preferences(dir, true);
  const catalog = new Catalog(async () => null);
  t.after(() => {
    catalog.dispose();
    prefs.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const view = async () => ({
    accountId: "work",
    connected: true,
    pending: false,
    models: [],
  });
  const act = accountActions({ id: "work", dir }, catalog, prefs, view);

  // Active panel account cannot be removed.
  await assert.rejects(act("remove", "work"), /INVALID_ACCOUNT/);

  // Rename rejects an unregistered account.
  await assert.rejects(act("rename", "ghost", "Ghost"), /SESSION_CHANGED/);

  // Remove succeeds even when the keyring entry is already gone (retry path),
  // forgetting orphaned SQLite rows and clearing account_meta.
  prefs.rename("orphan", "Old");
  prefs.replaceAccountMeta([{ id: "orphan", connected: false }]);
  const removed = await act("remove", "orphan");
  assert.equal(removed.revoked, null);
  assert.equal(prefs.read("orphan").alias, "");
  assert.deepEqual(prefs.accountMeta(), []);

  // Even when prefs.forget throws, remove propagates the error and still clears account_meta.
  prefs.rename("stuck", "Stuck");
  prefs.replaceAccountMeta([{ id: "stuck", connected: false }]);
  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    db.exec(
      "CREATE TRIGGER fail_remove BEFORE DELETE ON prefs WHEN OLD.id='stuck' BEGIN SELECT RAISE(ABORT,'remove failed'); END;",
    );
    await assert.rejects(act("remove", "stuck"), /remove failed/);
    assert.deepEqual(prefs.accountMeta(), []);
    assert.equal(prefs.read("stuck").alias, "Stuck");
  } finally {
    db.close();
  }
});
