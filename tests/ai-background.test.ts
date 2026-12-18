import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "../app/api/ai/background/route";

const validPngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAAAElFTkSuQmCC";
const validPngBytes = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0x00, 0x00, 0x00, 0x00,
]);

function request(body: string, ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`) {
  return new NextRequest("https://giftflow.test/api/ai/background", {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": ip },
    body,
  });
}

function providerResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("AI background API", () => {
  beforeEach(() => {
    vi.stubEnv("IMAGE_GENERATION_API_KEY", "test-only-key");
    vi.stubEnv("IMAGE_GENERATION_BASE_URL", "https://api.openai.com/v1");
    vi.stubEnv("IMAGE_GENERATION_ALLOWED_HOSTS", "api.openai.com");
    vi.stubEnv("IMAGE_GENERATION_MODEL", "gpt-image-1");
    vi.stubEnv("IMAGE_GENERATION_IMAGE_HOSTS", "");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(providerResponse({ data: [{ b64_json: validPngBase64 }] })));
    vi.spyOn(console, "info").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("submits a valid prompt and returns a validated image data URL", async () => {
    const response = await POST(request(JSON.stringify({ prompt: "soft pastel garden flowers" })));
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.imageDataUrl).toMatch(/^data:image\/png;base64,/);
    expect(fetch).toHaveBeenCalledWith(
      "https://api.openai.com/v1/images/generations",
      expect.objectContaining({ method: "POST", redirect: "error" }),
    );
  });

  it.each([
    ["empty prompt", { prompt: "" }],
    ["overlong prompt", { prompt: "x".repeat(401) }],
    ["missing prompt", {}],
  ])("rejects %s", async (_name, body) => {
    const response = await POST(request(JSON.stringify(body)));
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("request_invalid");
  });

  it("rejects invalid JSON and oversized streamed bodies before contacting the provider", async () => {
    const invalid = await POST(request("{"));
    const oversized = await POST(request(JSON.stringify({ prompt: "x".repeat(8_100) })));
    expect(invalid.status).toBe(400);
    expect(oversized.status).toBe(413);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("reports missing API keys and rejects unapproved service hosts", async () => {
    vi.stubEnv("IMAGE_GENERATION_API_KEY", "");
    const missingKey = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(missingKey.status).toBe(503);
    expect((await missingKey.json()).error.code).toBe("api_key_missing");

    vi.stubEnv("IMAGE_GENERATION_API_KEY", "test-only-key");
    vi.stubEnv("IMAGE_GENERATION_BASE_URL", "https://unexpected.example/v1");
    const invalidHost = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(invalidHost.status).toBe(500);
    expect((await invalidHost.json()).error.code).toBe("service_configuration_error");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("classifies timeouts, provider rate limits, and provider quota errors", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"));
    const timeout = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(timeout.status).toBe(504);
    expect((await timeout.json()).error.code).toBe("upstream_timeout");

    vi.mocked(fetch).mockResolvedValueOnce(providerResponse({ error: { code: "rate_limit" } }, 429));
    const rateLimited = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(rateLimited.status).toBe(429);
    expect((await rateLimited.json()).error.code).toBe("provider_unavailable");

    vi.mocked(fetch).mockResolvedValueOnce(providerResponse({ error: { code: "insufficient_quota" } }, 402));
    const quota = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(quota.status).toBe(503);
    expect((await quota.json()).error.code).toBe("provider_quota_exceeded");

    vi.mocked(fetch).mockRejectedValueOnce(new TypeError("network unavailable"));
    const network = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(network.status).toBe(502);
    expect((await network.json()).error.code).toBe("network_error");

    vi.mocked(fetch).mockResolvedValueOnce(providerResponse({ error: { code: "server_error" } }, 500));
    const providerError = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(providerError.status).toBe(502);
    expect((await providerError.json()).error.code).toBe("provider_unavailable");
  });

  it("rejects malformed, unsupported, or oversized provider images", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(providerResponse({ data: [{ b64_json: "not-base64!" }] }));
    const badBase64 = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(badBase64.status).toBe(502);
    expect((await badBase64.json()).error.code).toBe("image_response_invalid");

    vi.mocked(fetch).mockResolvedValueOnce(providerResponse({ data: [{ b64_json: validPngBase64, mime_type: "image/jpeg" }] }));
    const badMime = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(badMime.status).toBe(502);

    vi.mocked(fetch).mockResolvedValueOnce(providerResponse({ data: [{ b64_json: "A".repeat(16_000_004) }] }));
    const oversizedImage = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(oversizedImage.status, JSON.stringify(await oversizedImage.clone().json())).toBe(502);
  });

  it("only fetches URL responses from explicitly approved image hosts", async () => {
    vi.stubEnv("IMAGE_GENERATION_IMAGE_HOSTS", "images.example.com");
    vi.mocked(fetch)
      .mockResolvedValueOnce(providerResponse({ data: [{ url: "https://images.example.com/generated.png" }] }))
      .mockResolvedValueOnce(new Response(
        validPngBytes,
        { headers: { "content-type": "image/png" } },
      ));
    const response = await POST(request(JSON.stringify({ prompt: "pastel flowers" })));
    expect(response.status).toBe(200);
    expect((await response.json()).imageDataUrl).toMatch(/^data:image\/png;base64,/);
  });

  it("enforces the per-subject request limit", async () => {
    const ip = `203.0.113.${Math.floor(Math.random() * 200) + 1}`;
    vi.mocked(fetch).mockImplementation(async () => providerResponse({ data: [{ b64_json: validPngBase64 }] }));
    for (let attempt = 0; attempt < 4; attempt += 1) {
      expect((await POST(request(JSON.stringify({ prompt: "pastel flowers" }), ip))).status).toBe(200);
    }
    const limited = await POST(request(JSON.stringify({ prompt: "pastel flowers" }), ip));
    expect(limited.status).toBe(429);
    expect((await limited.json()).error.code).toBe("rate_limited");
  });
});
