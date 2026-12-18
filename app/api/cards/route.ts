import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { isCardData } from "../../../lib/card";
import { parseImageDataUrl } from "../../../lib/image";

export const runtime = "nodejs";

const createTimes = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_CREATES = 8;

class CardRequestTooLargeError extends Error {}

async function readLimitedRequest(request: NextRequest, maxBytes: number) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new CardRequestTooLargeError();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

async function fetchWithRetry(url: string, init: RequestInit, timeoutMs = 12_000) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (response.ok || response.status < 500 || attempt === 1) return response;
      await response.body?.cancel();
    } catch (error) {
      if (attempt === 1) throw error;
    }
  }
  throw new Error("Storage request failed after retry");
}

async function uploadCardImage(config: { url: string; key: string }, objectPath: string, dataUrl: string) {
  const image = parseImageDataUrl(dataUrl);
  const bytes = Buffer.from(image.bytes);
  const response = await fetchWithRetry(`${config.url}/storage/v1/object/giftflow-cards/${objectPath}`, {
    method: "POST",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": image.mime,
      "cache-control": "31536000",
      "x-upsert": "true",
    },
    body: bytes,
  });
  if (!response.ok) throw new Error("Storage upload failed");
  return `${config.url}/storage/v1/object/public/giftflow-cards/${objectPath}`;
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.username || parsed.password || (parsed.protocol !== "https:" && !(process.env.NODE_ENV === "development" && parsed.hostname === "localhost"))) return null;
    return { url: parsed.origin, key };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.json({ error: "云端分享尚未配置，当前可使用本地分享链接。" }, { status: 503 });
  }

  const ip = request.headers.get("x-real-ip")?.trim() || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  if (createTimes.size > 5_000) {
    for (const [address, timestamps] of createTimes) {
      if (timestamps.every((timestamp) => now - timestamp >= WINDOW_MS)) createTimes.delete(address);
    }
  }
  if (!createTimes.has(ip) && createTimes.size >= 10_000) {
    return NextResponse.json({ error: "当前请求较多，请稍后再试。" }, { status: 503 });
  }
  const recent = (createTimes.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_CREATES) {
    return NextResponse.json({ error: "分享创建过于频繁，请稍后再试。" }, { status: 429 });
  }
  recent.push(now);
  createTimes.set(ip, recent);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 600_000) {
    return NextResponse.json({ error: "贺卡图片数据较大，请压缩图片后再分享。" }, { status: 413 });
  }

  let rawText: string;
  try {
    rawText = await readLimitedRequest(request, 600_000);
  } catch (error) {
    const tooLarge = error instanceof CardRequestTooLargeError;
    return NextResponse.json(
      { error: tooLarge ? "贺卡图片数据较大，请压缩图片后再分享。" : "贺卡请求格式无效。" },
      { status: tooLarge ? 413 : 400 },
    );
  }
  let raw: unknown = null;
  try { raw = JSON.parse(rawText); } catch { /* invalid JSON is handled below */ }
  const card = raw && typeof raw === "object" ? (raw as { card?: unknown }).card : null;
  if (!isCardData(card)) {
    return NextResponse.json({ error: "贺卡内容格式无效。" }, { status: 400 });
  }

  const shareId = crypto.randomUUID();
  const ownerToken = crypto.randomUUID();
  const ownerTokenHash = createHash("sha256").update(ownerToken).digest("hex");
  const uploadedPaths: string[] = [];
  try {
    const storedCard = { ...card };
    if (typeof storedCard.photo === "string" && storedCard.photo.startsWith("data:image/")) {
      const image = parseImageDataUrl(storedCard.photo);
      const objectPath = `${shareId}/photo.${image.extension}`;
      uploadedPaths.push(objectPath);
      storedCard.photo = await uploadCardImage(config, objectPath, storedCard.photo);
    }
    if (typeof storedCard.backgroundImage === "string" && storedCard.backgroundImage.startsWith("data:image/")) {
      const image = parseImageDataUrl(storedCard.backgroundImage);
      const objectPath = `${shareId}/background.${image.extension}`;
      uploadedPaths.push(objectPath);
      storedCard.backgroundImage = await uploadCardImage(config, objectPath, storedCard.backgroundImage);
    }

    const response = await fetch(`${config.url}/rest/v1/cards`, {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ share_id: shareId, payload: storedCard, owner_token_hash: ownerTokenHash }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) throw new Error("Database insert failed");
    return NextResponse.json({ id: shareId, ownerToken }, { status: 201 });
  } catch {
    if (uploadedPaths.length) {
      await fetchWithRetry(`${config.url}/storage/v1/object/giftflow-cards`, {
        method: "DELETE",
        headers: {
          apikey: config.key,
          Authorization: `Bearer ${config.key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prefixes: uploadedPaths }),
      }).then((cleanup) => {
        if (!cleanup.ok) {
          console.error(JSON.stringify({
            event: "supabase_storage_cleanup_failed",
            object_paths: uploadedPaths,
            status: cleanup.status,
          }));
        }
      }).catch(() => {
        console.error(JSON.stringify({
          event: "supabase_storage_cleanup_failed",
          object_paths: uploadedPaths,
          reason: "network_error",
        }));
      });
    }
    return NextResponse.json({ error: "云端保存请求失败，请稍后重试。" }, { status: 502 });
  }
}
