import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAiRateLimitStore, type RateLimitResult } from "../../../../lib/ai-rate-limit";
import { imageDataUrlFromBytes, ImageValidationError, isValidBase64, parseImageDataUrl, validateImageBytes } from "../../../../lib/image";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_REQUEST_BYTES = 8_000;
const MAX_UPSTREAM_IMAGE_BYTES = 12_000_000;
const MAX_UPSTREAM_JSON_BYTES = 16_500_000;
const UPSTREAM_TIMEOUT_MS = 55_000;
const IMAGE_TIMEOUT_MS = 15_000;
const bodySchema = z.object({
  prompt: z.string().trim().min(4).max(400),
}).strict();

type ApiErrorCode =
  | "api_key_missing"
  | "service_configuration_error"
  | "request_invalid"
  | "payload_too_large"
  | "rate_limited"
  | "daily_quota_exceeded"
  | "provider_quota_exceeded"
  | "provider_unavailable"
  | "upstream_timeout"
  | "network_error"
  | "image_response_invalid"
  | "internal_error";

class RequestBodyTooLargeError extends Error {}
class InvalidProviderConfigurationError extends Error {}
class InvalidImageResponseError extends Error {}

function errorResponse(code: ApiErrorCode, message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error: { code, message } }, { status, headers });
}

async function readLimitedBody(stream: ReadableStream<Uint8Array> | null, maxBytes: number) {
  if (!stream) return new Uint8Array();
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new RequestBodyTooLargeError("Request body exceeds the allowed size");
    }
    chunks.push(value);
  }
  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

function getAllowedHosts(value: string | undefined, defaultHosts: string[]) {
  const hosts = (value ? value.split(",") : defaultHosts)
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
  if (!hosts.length || hosts.some((host) => !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(host))) {
    throw new InvalidProviderConfigurationError("Allowed hosts must be exact hostnames");
  }
  return new Set(hosts);
}

function getProviderConfig() {
  const baseUrl = process.env.IMAGE_GENERATION_BASE_URL || "https://api.openai.com/v1";
  const url = new URL(baseUrl);
  const allowedHosts = getAllowedHosts(process.env.IMAGE_GENERATION_ALLOWED_HOSTS, ["api.openai.com"]);
  if (
    url.protocol !== "https:" || url.username || url.password || url.search || url.hash ||
    url.port || !allowedHosts.has(url.hostname.toLowerCase())
  ) {
    throw new InvalidProviderConfigurationError("IMAGE_GENERATION_BASE_URL must use HTTPS and an explicitly allowed host.");
  }
  const model = process.env.IMAGE_GENERATION_MODEL?.trim() || "gpt-image-1";
  if (!model || model.length > 100) {
    throw new InvalidProviderConfigurationError("IMAGE_GENERATION_MODEL must be a non-empty model name of at most 100 characters.");
  }
  return { baseUrl: url.toString().replace(/\/$/, ""), allowedHosts, model };
}

function getImageHosts() {
  const configured = process.env.IMAGE_GENERATION_IMAGE_HOSTS;
  if (!configured?.trim()) return new Set<string>();
  try {
    return getAllowedHosts(configured, []);
  } catch {
    throw new InvalidProviderConfigurationError("IMAGE_GENERATION_IMAGE_HOSTS must contain exact hostnames separated by commas.");
  }
}

function getRateLimitSubject(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = request.headers.get("x-real-ip")?.trim() || forwarded || "unknown";
  return createHash("sha256").update(address).digest("hex");
}

function logGeneration(event: {
  outcome: "success" | "rejected" | "failure";
  code: string;
  durationMs: number;
}) {
  console.info(JSON.stringify({
    event: "ai_image_generation",
    outcome: event.outcome,
    code: event.code,
    duration_ms: event.durationMs,
  }));
}

function decodeBase64Image(encoded: string, mime: string) {
  if (encoded.length > Math.ceil(MAX_UPSTREAM_IMAGE_BYTES / 3) * 4) {
    throw new InvalidImageResponseError("The provider image exceeds the allowed size");
  }
  if (!isValidBase64(encoded)) {
    throw new InvalidImageResponseError("The provider returned invalid base64 image data");
  }
  const estimatedBytes = Math.floor(encoded.length * 3 / 4) - (encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0);
  if (estimatedBytes <= 0 || estimatedBytes > MAX_UPSTREAM_IMAGE_BYTES) {
    throw new InvalidImageResponseError("The provider image exceeds the allowed size");
  }
  const dataUrl = `data:${mime};base64,${encoded}`;
  try {
    const parsed = parseImageDataUrl(dataUrl, 16_100_000);
    if (parsed.bytes.byteLength > MAX_UPSTREAM_IMAGE_BYTES) {
      throw new InvalidImageResponseError("The provider image exceeds the allowed size");
    }
    return dataUrl;
  } catch (error) {
    if (error instanceof InvalidImageResponseError) throw error;
    throw new InvalidImageResponseError("The provider returned an unsupported or damaged image");
  }
}

async function readImageUrl(imageUrl: string) {
  const url = new URL(imageUrl);
  const allowedHosts = getImageHosts();
  if (
    url.protocol !== "https:" || url.username || url.password || url.port ||
    !allowedHosts.has(url.hostname.toLowerCase())
  ) {
    throw new InvalidImageResponseError("The provider returned an image URL on an unapproved host");
  }

  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS),
  });
  if (!response.ok) throw new InvalidImageResponseError("The provider image URL could not be retrieved");
  const mime = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() || "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
    throw new InvalidImageResponseError("The provider image URL returned an unsupported MIME type");
  }
  const length = Number(response.headers.get("content-length") || 0);
  if (length > MAX_UPSTREAM_IMAGE_BYTES) {
    throw new InvalidImageResponseError("The provider image exceeds the allowed size");
  }
  const bytes = await readLimitedBody(response.body, MAX_UPSTREAM_IMAGE_BYTES);
  try {
    validateImageBytes(bytes, mime);
    return imageDataUrlFromBytes(bytes, mime);
  } catch {
    throw new InvalidImageResponseError("The provider returned an unsupported or damaged image");
  }
}

async function parseProviderImage(response: Response, imageHostsEnabled: boolean) {
  const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new InvalidImageResponseError("The provider returned an unsupported response MIME type");
  }
  const responseLength = Number(response.headers.get("content-length") || 0);
  if (responseLength > MAX_UPSTREAM_JSON_BYTES) {
    throw new InvalidImageResponseError("The provider response exceeds the allowed size");
  }
  const bodyBytes = await readLimitedBody(response.body, MAX_UPSTREAM_JSON_BYTES);
  let result: unknown;
  try {
    result = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes));
  } catch {
    throw new InvalidImageResponseError("The provider returned invalid JSON");
  }
  if (!result || typeof result !== "object") {
    throw new InvalidImageResponseError("The provider response is not a valid image result");
  }
  const data = (result as { data?: unknown }).data;
  const image = Array.isArray(data) ? data[0] : null;
  if (!image || typeof image !== "object") {
    throw new InvalidImageResponseError("The provider response does not contain an image");
  }

  const record = image as { b64_json?: unknown; url?: unknown; mime_type?: unknown };
  if (typeof record.b64_json === "string") {
    const mime = typeof record.mime_type === "string" ? record.mime_type.toLowerCase() : "image/png";
    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
      throw new InvalidImageResponseError("The provider returned an unsupported image MIME type");
    }
    return decodeBase64Image(record.b64_json, mime);
  }
  if (typeof record.url === "string" && imageHostsEnabled) {
    return readImageUrl(record.url);
  }
  throw new InvalidImageResponseError(
    typeof record.url === "string"
      ? "Image URL responses are disabled until IMAGE_GENERATION_IMAGE_HOSTS is configured."
      : "The provider response contains neither a supported base64 image nor an allowed image URL.",
  );
}

function classifyProviderError(status: number, body: Uint8Array) {
  let providerCode = "";
  try {
    const payload: unknown = JSON.parse(new TextDecoder().decode(body));
    if (payload && typeof payload === "object") {
      const error = (payload as { error?: unknown }).error;
      if (error && typeof error === "object") {
        const code = (error as { code?: unknown }).code;
        const type = (error as { type?: unknown }).type;
        providerCode = `${String(code || "")} ${String(type || "")}`.toLowerCase();
      }
    }
  } catch {
    providerCode = "";
  }
  if (status === 429) return { code: "provider_unavailable" as const, message: "图片服务繁忙或请求受限，请稍后重试。", status: 429 };
  if (status === 402 || /insufficient_quota|billing|credit|quota/.test(providerCode)) {
    return { code: "provider_quota_exceeded" as const, message: "图片服务额度不足，请检查服务商账户额度与计费配置。", status: 503 };
  }
  if (status === 401 || status === 403) {
    return { code: "service_configuration_error" as const, message: "图片服务认证失败，请检查服务端 API Key 与服务商配置。", status: 502 };
  }
  return { code: "provider_unavailable" as const, message: "图片生成服务暂时不可用，请稍后重试。", status: 502 };
}

export async function POST(request: NextRequest) {
  const startedAt = Date.now();
  const respond = (code: ApiErrorCode, message: string, status: number, headers?: HeadersInit) => {
    logGeneration({ outcome: status >= 500 ? "failure" : "rejected", code, durationMs: Date.now() - startedAt });
    return errorResponse(code, message, status, headers);
  };

  const apiKey = process.env.IMAGE_GENERATION_API_KEY?.trim();
  if (!apiKey) {
    return respond("api_key_missing", "AI 图片服务未配置，请设置服务端 IMAGE_GENERATION_API_KEY。", 503);
  }

  let provider: ReturnType<typeof getProviderConfig>;
  let imageHostsEnabled = false;
  try {
    provider = getProviderConfig();
    imageHostsEnabled = getImageHosts().size > 0;
  } catch {
    return respond(
      "service_configuration_error",
      "AI 图片服务配置无效。请检查 HTTPS 服务地址、允许的服务主机名及模型配置。",
      500,
    );
  }

  let rawText: string;
  try {
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_REQUEST_BYTES) {
      return respond("payload_too_large", "请求内容过大。", 413);
    }
    const body = await readLimitedBody(request.body, MAX_REQUEST_BYTES);
    rawText = new TextDecoder("utf-8", { fatal: true }).decode(body);
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      return respond("payload_too_large", "请求内容过大。", 413);
    }
    return respond("request_invalid", "请求内容无效，请提交有效的 JSON 请求。", 400);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(rawText);
  } catch {
    return respond("request_invalid", "请求内容无效，请提交有效的 JSON 请求。", 400);
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return respond("request_invalid", "请提供 4 至 400 个字符的图片描述。", 400);
  }

  let limit: RateLimitResult;
  try {
    limit = await getAiRateLimitStore().consume(getRateLimitSubject(request));
  } catch {
    return respond("internal_error", "AI 图片额度服务暂时不可用，请稍后重试。", 503);
  }
  if (!limit.allowed) {
    const daily = limit.reason === "daily_limit";
    return respond(
      daily ? "daily_quota_exceeded" : "rate_limited",
      daily ? "今日 AI 图片生成额度已用完，请明天再试。" : "生成请求较频繁，请稍后再试。",
      429,
      {
        "Retry-After": String(limit.retryAfterSeconds),
        "X-RateLimit-Limit": String(limit.limit),
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    );
  }

  const endpoint = `${provider.baseUrl}/images/generations`;
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      redirect: "error",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: provider.model,
        prompt: `Create a refined, tasteful, text-free greeting card background illustration. No letters, words, logos, or watermark. Visual direction: ${parsed.data.prompt}`,
        size: "1024x1024",
        quality: "low",
        output_format: "png",
        n: 1,
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    if (!response.ok) {
      let errorBody = new Uint8Array();
      try {
        errorBody = await readLimitedBody(response.body, 32_000);
      } catch (error) {
        if (!(error instanceof RequestBodyTooLargeError)) throw error;
      }
      const failure = classifyProviderError(response.status, errorBody);
      return respond(failure.code, failure.message, failure.status);
    }

    const imageDataUrl = await parseProviderImage(response, imageHostsEnabled);
    logGeneration({ outcome: "success", code: "ok", durationMs: Date.now() - startedAt });
    return NextResponse.json(
      { imageDataUrl },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-RateLimit-Limit": String(limit.limit),
          "X-RateLimit-Remaining": String(limit.remaining),
        },
      },
    );
  } catch (error) {
    if (error instanceof InvalidImageResponseError || error instanceof ImageValidationError || error instanceof RequestBodyTooLargeError) {
      return respond("image_response_invalid", error.message, 502);
    }
    if (error instanceof InvalidProviderConfigurationError) {
      return respond("service_configuration_error", "图片服务地址配置无效。", 500);
    }
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      return respond("upstream_timeout", "图片生成请求超时，请稍后重试。", 504);
    }
    if (error instanceof TypeError) {
      return respond("network_error", "无法连接图片生成服务，请检查网络及服务配置。", 502);
    }
    return respond("internal_error", "图片生成服务发生内部错误，请稍后重试。", 500);
  }
}
