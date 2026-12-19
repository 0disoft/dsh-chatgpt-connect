import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const keyringStub =
  "data:text/javascript," +
  encodeURIComponent(`
  export class AsyncEntry {
    async getPassword() { return null; }
    async setPassword() {}
    async deletePassword() {}
  }
`);
const hooks = registerHooks({
  resolve(id, context, next) {
    return id === "@napi-rs/keyring"
      ? { url: keyringStub, shortCircuit: true }
      : next(id, context);
  },
});
const { keyring } = await import("../src/plugin/vault.ts");
const { clearDiagnostics, recentDiagnostics } = await import(
  "../src/plugin/errors.ts"
);
after(() => hooks.deregister());

test("vault.exclusive rejects directory, symlink and corrupt lock files with VAULT_INVALID", async (t) => {
  // 1) Directory lock path
  {
    const dir = mkdtempSync(join(tmpdir(), "vault-dir-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    mkdirSync(join(dir, "session.lock"));
    const vault = await keyring(dir, "default");
    await assert.rejects(
      vault.exclusive(async () => {}),
      /VAULT_INVALID/,
    );
  }

  // 2) Symlink lock path (POSIX)
  if (process.platform !== "win32") {
    const dir = mkdtempSync(join(tmpdir(), "vault-sym-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const target = join(dir, "real.lock");
    writeFileSync(target, "");
    symlinkSync(target, join(dir, "session.lock"));
    const vault = await keyring(dir, "default");
    await assert.rejects(
      vault.exclusive(async () => {}),
      /VAULT_INVALID/,
    );
  }

  // 3) Corrupted non-SQLite lock file classifies as VAULT_INVALID and records vault.lock diagnostic
  {
    clearDiagnostics();
    const dir = mkdtempSync(join(tmpdir(), "vault-corrupt-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    writeFileSync(join(dir, "session.lock"), "not a sqlite database file");
    const vault = await keyring(dir, "default");
    await assert.rejects(
      vault.exclusive(async () => {}),
      /VAULT_INVALID/,
    );
    const diag = recentDiagnostics(10);
    assert.ok(diag.some((d) => d.stage === "vault.lock"));
    clearDiagnostics();
  }
});
