// macOS Security.framework uses the process HOME to locate its keychain.
// Isolate Node's home directory for the CLI and Harness without moving the
// native keychain. Only fixture processes receive this preload.
const os = require("node:os");
const { syncBuiltinESMExports } = require("node:module");
const { isAbsolute } = require("node:path");
const home = process.env.CONNECT_FIXTURE_HOME;
if (!home || !isAbsolute(home)) throw Error("Missing fixture home");
os.homedir = () => home;
syncBuiltinESMExports();
