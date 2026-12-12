import { hostID, listen } from "./auth.ts";
import { verifySession } from "./session.ts";
import { spawn } from "node:child_process";
async function main() {
  const { pending, result } = await listen(hostID());
  if (process.argv.includes("--firefox")) {
    const child = spawn(
      "systemd-run",
      [
        "--user",
        "--quiet",
        "--collect",
        "--description=ChatGPT Connect authorization",
        "/usr/bin/firefox",
        "--new-tab",
        pending.url,
      ],
      { stdio: "ignore" },
    );
    child.on("exit", (status) => {
      if (status !== 0) console.error("BROWSER_LAUNCH_FAILED");
    });
    child.on("error", () => console.error("BROWSER_LAUNCH_FAILED"));
  } else console.log("Open in your own browser:", pending.url);
  console.log("waiting_for_login");
  const { client, code } = await result;
  await verifySession(
    pending,
    { client, code },
    {
      report: (line: string) => {
        console.log(line);
        if (line === "revocation=unconfirmed") process.exitCode = 1;
      },
    },
  );
}
main().catch((e) => {
  console.error(
    /^[A-Z][A-Z0-9_]{1,48}$/.test(e.message)
      ? e.message
      : "PROBE_ERROR_" + e.name,
  );
  process.exitCode = 1;
});
