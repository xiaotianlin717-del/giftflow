import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "../app/api/cards/route";
import { getTemplate } from "../lib/templates";
import type { CardData } from "../lib/card";

const jpegBytes = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0xff, 0xd9]);
const pngBytes = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0x00, 0x00, 0x00, 0x00,
]);
const webpBytes = Uint8Array.from([
  0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
  0x56, 0x50, 0x38, 0x58, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
]);

function dataUrl(mime: string, bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:${mime};base64,${btoa(binary)}`;
}

const imageData = {
  jpeg: dataUrl("image/jpeg", jpegBytes),
  png: dataUrl("image/png", pngBytes),
  webp: dataUrl("image/webp", webpBytes),
};

function card(image?: string): CardData {
  const template = getTemplate("birthday");
  return {
    id: "gf-storage-test",
    templateId: template.id,
    recipient: "小林",
    sender: "朋友",
    title: template.title,
    message: template.message,
    background: template.background,
    accent: template.accent,
    textColor: template.textColor,
    photo: image,
    createdAt: "2026-12-17T00:00:00.000Z",
  };
}

function postRequest(value: CardData) {
  return new NextRequest("https://giftflow.test/api/cards", {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": `192.0.2.${Math.floor(Math.random() * 200) + 1}` },
    body: JSON.stringify({ card: value }),
  });
}

describe("cloud card image storage", () => {
  beforeEach(() => {
    vi.stubEnv("SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-only-service-key");
    vi.stubGlobal("fetch", vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/storage/v1/object/giftflow-cards/")) {
        return Promise.resolve(new Response(JSON.stringify({ Key: url.split("/giftflow-cards/")[1] }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }));
      }
      if (url.endsWith("/rest/v1/cards")) return Promise.resolve(new Response(null, { status: 201 }));
      return Promise.resolve(new Response(null, { status: 200 }));
    }));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each([
    ["jpeg", "jpg", "image/jpeg"],
    ["png", "png", "image/png"],
    ["webp", "webp", "image/webp"],
  ] as const)("stores %s using its matching extension and MIME", async (format, extension, mime) => {
    const response = await POST(postRequest(card(imageData[format])));
    expect(response.status).toBe(201);
    const uploadCall = vi.mocked(fetch).mock.calls[0];
    expect(String(uploadCall[0])).toMatch(new RegExp(`/photo\\.${extension}$`));
    const headers = new Headers(uploadCall[1]?.headers);
    expect(headers.get("content-type")).toBe(mime);
    expect(headers.get("x-upsert")).toBe("true");
  });

  it("saves cards without images", async () => {
    const response = await POST(postRequest(card()));
    expect(response.status).toBe(201);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("retries a transient image upload failure once", async () => {
    vi.mocked(fetch)
      .mockRejectedValueOnce(new TypeError("transient network failure"))
      .mockResolvedValueOnce(new Response(JSON.stringify({ Key: "uploaded" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 201 }));
    const response = await POST(postRequest(card(imageData.jpeg)));
    expect(response.status).toBe(201);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("cleans up the image path if both upload attempts fail", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const response = await POST(postRequest(card(imageData.jpeg)));
    expect(response.status).toBe(502);
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(String(vi.mocked(fetch).mock.calls[2][0])).toContain("/storage/v1/object/giftflow-cards");
  });

  it("cleans up uploaded images when the database insert fails", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify({ Key: "uploaded" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const response = await POST(postRequest(card(imageData.png)));
    expect(response.status).toBe(502);
    expect(String(vi.mocked(fetch).mock.calls[2][0])).toContain("/storage/v1/object/giftflow-cards");
  });

  it("logs cleanup failures without exposing service credentials", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify({ Key: "uploaded" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    const response = await POST(postRequest(card(imageData.webp)));
    expect(response.status).toBe(502);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('"event":"supabase_storage_cleanup_failed"'));
    expect(vi.mocked(console.error).mock.calls.flat().join(" ")).not.toContain("test-only-service-key");
  });
});
