// Run in a fresh process to isolate peak RSS from earlier workloads.
import { preferences } from "../dist/preferences.js";
import { prepareImages } from "../dist/images.js";
import assert from "node:assert/strict";
const [mode, dir] = process.argv.slice(2);
if (mode === "sqlite") {
  const store = preferences(dir, true);
  try {
    for (let i = 0; i < 40; i++)
      store.record("parallel", "m", {
        outcome: "completed",
        elapsedMs: 70,
        stage: "idle",
        firstMs: 20,
        textMs: 40,
      });
  } finally {
    store.close();
  }
} else {
  assert.equal(mode, "images");
  const bytes = 1536 * 1024;
  const content = Array.from({ length: 8 }, (_, i) => ({
    type: "image",
    attachment: {
      attachmentId: String(i),
      mediaType: "image/png",
      width: 2048,
      height: 2048,
      bytes,
    },
  }));
  const store = {
    async readImageRequest(attachment) {
      await new Promise((resolve) => setTimeout(resolve, 5));
      return {
        attachment,
        bytes,
        mediaType: "image/png",
        data: new Uint8Array(bytes).fill(1),
      };
    },
  };
  const baseline = process.memoryUsage().rss;
  const start = performance.now();
  const urls = await prepareImages(
    { messages: [{ role: "user", content }] },
    { inputModalities: ["image"] },
    () => store,
    new AbortController().signal,
  );
  assert.equal(urls.size, 8);
  for (const url of urls.values())
    assert.equal(url.length, 2 * 1024 * 1024 + 22);
  console.log(
    JSON.stringify({
      ms: +(performance.now() - start).toFixed(2),
      peakDeltaMiB: +(
        (process.resourceUsage().maxRSS * 1024 - baseline) /
        1048576
      ).toFixed(2),
    }),
  );
}
