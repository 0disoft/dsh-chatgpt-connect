import { attachmentService, imageLimits } from "./harness.ts";
import { recordDiagnostic } from "./errors.ts";
import {
  LlmError,
  IMAGE_OFFLOAD_REQUIRED_CODE,
  offloadedImageText,
  requiredImageOffload,
  type ImageBlock,
  type GenerateOptions,
  type LlmImageRequestBudget,
  type LlmResolvedModelInfo,
} from "@deepseek-ai/dsh-llm";
type Ref = ImageBlock["attachment"];
export const budget = {
  representation: "base64",
  maxImages: 8,
  maxBytes: 16 * 1024 * 1024,
} satisfies LlmImageRequestBudget;
const maxBytes = 4 * 1024 * 1024;
export function target(ref: Ref) {
  const scale = Math.min(1, 2048 / Math.max(ref.width, ref.height));
  return {
    width: Math.max(1, Math.round(ref.width * scale)),
    height: Math.max(1, Math.round(ref.height * scale)),
    ...imageLimits(maxBytes),
  };
}
export interface Attachments {
  readImageRequest(
    ref: Ref,
    size: ReturnType<typeof target>,
    signal?: AbortSignal,
  ): Promise<{
    attachment: Ref;
    data: Uint8Array;
    bytes: number;
    mediaType: string;
  }>;
}
// Planning estimate only. Usage events always come from the server.
export function priceImages(images: readonly ImageBlock[]) {
  return images.map((b) => {
    if (b.offloaded)
      return { visualTokens: 0, text: offloadedImageText(b.attachment) };
    const { width, height } = target(b.attachment);
    return {
      visualTokens: Math.ceil(width / 32) * Math.ceil(height / 32),
      text: "",
    };
  });
}
function unsupported(): never {
  throw new LlmError(
    "Invalid or unsupported ChatGPT image attachment",
    "UNSUPPORTED_CONTENT",
  );
}
function overflow(offloadImages: number) {
  if (offloadImages)
    throw new LlmError(
      "ChatGPT request image limit exceeded",
      IMAGE_OFFLOAD_REQUIRED_CODE,
      { offloadImages },
    );
}
const types = new Set(["image/png", "image/jpeg", "image/webp"]);
type CachedImage = { bytes: number; encoded: number; url: string };
export class ImageCache {
  private readonly entries = new Map<string, CachedImage>();
  private total = 0;
  private readonly limit: number;
  constructor(limit = budget.maxBytes) {
    this.limit = limit;
  }
  get size() {
    return this.entries.size;
  }
  get(key: string) {
    const entry = this.entries.get(key);
    if (!entry) return;
    // Refresh LRU recency.
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry;
  }
  set(key: string, entry: CachedImage) {
    if (entry.encoded > this.limit) return;
    const prev = this.entries.get(key);
    if (prev) {
      this.total -= prev.encoded;
      this.entries.delete(key);
    }
    while (this.total + entry.encoded > this.limit && this.entries.size) {
      const oldest = this.entries.entries().next().value;
      if (!oldest) break;
      this.entries.delete(oldest[0]);
      this.total -= oldest[1].encoded;
    }
    this.entries.set(key, entry);
    this.total += entry.encoded;
  }
  clear() {
    this.entries.clear();
    this.total = 0;
  }
}
function cacheKey(r: Ref, size: ReturnType<typeof target>) {
  return `${r.attachmentId}:${r.mediaType}:${r.bytes}:${size.width}x${size.height}`;
}
export async function prepareImages(
  options: GenerateOptions,
  model: LlmResolvedModelInfo,
  store: (() => Attachments | undefined) | undefined,
  signal: AbortSignal,
  cache?: ImageCache,
) {
  const refs = new Map<string, Ref>();
  for (const msg of options.messages)
    for (const b of msg.content) {
      if (b.type !== "image") continue;
      const r = b.attachment;
      if (msg.role !== "user" || !r?.attachmentId) unsupported();
      if (b.offloaded) continue;
      if (
        !model.inputModalities?.includes("image") ||
        !types.has(r.mediaType) ||
        ![r.width, r.height, r.bytes].every(
          (n) => Number.isSafeInteger(n) && n > 0,
        )
      )
        unsupported();
      refs.set(r.attachmentId, r);
    }
  const urls = new Map<string, string>();
  if (!refs.size) return urls;
  overflow(requiredImageOffload(options.messages, budget, () => 0));
  const service = attachmentService(store);
  if (!service) unsupported();
  const sizes = new Map<string, number>();
  const pending = refs.entries();
  const stop = new AbortController();
  const active = AbortSignal.any([signal, stop.signal]);
  let encoded = 0;
  async function worker(source: Attachments) {
    for (const [id, r] of pending) {
      active.throwIfAborted();
      const spec = target(r);
      const key = cacheKey(r, spec);
      const hit = cache?.get(key);
      if (hit) {
        sizes.set(id, hit.bytes);
        encoded += hit.encoded;
        if (encoded <= budget.maxBytes) urls.set(id, hit.url);
        else urls.clear();
        continue;
      }
      const v = await source.readImageRequest(r, spec, active);
      active.throwIfAborted();
      if (
        v.attachment?.attachmentId !== id ||
        !types.has(v.mediaType) ||
        !(v.data instanceof Uint8Array) ||
        v.bytes !== v.data.byteLength ||
        !v.bytes ||
        v.bytes > maxBytes
      )
        unsupported();
      sizes.set(id, v.bytes);
      // Keep only encoded output. Finish counting on overflow for exact offload hints.
      const encodedBytes = Math.ceil(v.bytes / 3) * 4;
      encoded += encodedBytes;
      if (encoded <= budget.maxBytes) {
        const bytes = Buffer.from(
          v.data.buffer,
          v.data.byteOffset,
          v.data.byteLength,
        );
        const url =
          "data:" + v.mediaType + ";base64," + bytes.toString("base64");
        urls.set(id, url);
        cache?.set(key, { bytes: v.bytes, encoded: encodedBytes, url });
      } else urls.clear();
    }
  }
  try {
    await Promise.all(
      Array.from({ length: Math.min(2, refs.size) }, () => worker(service)),
    );
  } catch (error) {
    stop.abort();
    signal.throwIfAborted();
    recordDiagnostic("images", error, "UNSUPPORTED_CONTENT");
    return unsupported();
  }
  overflow(
    requiredImageOffload(options.messages, budget, (b) =>
      sizes.get(b.attachment.attachmentId)!,
    ),
  );
  return urls;
}
export function imagePart(b: ImageBlock, urls?: ReadonlyMap<string, string>) {
  if (!b.attachment?.attachmentId) unsupported();
  if (b.offloaded)
    return { type: "input_text", text: offloadedImageText(b.attachment) };
  const image_url = urls?.get(b.attachment.attachmentId);
  if (!image_url) unsupported();
  return { type: "input_image", image_url, detail: "auto" };
}
