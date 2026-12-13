import { attachmentService, imageLimits } from "./harness.ts";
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
export async function prepareImages(
  options: GenerateOptions,
  model: LlmResolvedModelInfo,
  store: (() => Attachments | undefined) | undefined,
  signal: AbortSignal,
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
      const v = await source.readImageRequest(r, target(r), active);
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
      encoded += Math.ceil(v.bytes / 3) * 4;
      if (encoded <= budget.maxBytes) {
        const bytes = Buffer.from(
          v.data.buffer,
          v.data.byteOffset,
          v.data.byteLength,
        );
        urls.set(
          id,
          "data:" + v.mediaType + ";base64," + bytes.toString("base64"),
        );
      } else urls.clear();
    }
  }
  try {
    await Promise.all(
      Array.from({ length: Math.min(2, refs.size) }, () => worker(service)),
    );
  } catch {
    stop.abort();
    signal.throwIfAborted();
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
