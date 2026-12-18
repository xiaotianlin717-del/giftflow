import { describe, expect, it } from "vitest";
import { MAX_IMAGE_DATA_URL_LENGTH, parseImageDataUrl, validateImageBytes } from "../lib/image";

const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0xff, 0xd9]);
const png = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0x00, 0x00, 0x00, 0x00,
]);
const webp = Uint8Array.from([
  0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
  0x56, 0x50, 0x38, 0x58, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
]);

function dataUrl(mime: string, bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:${mime};base64,${btoa(binary)}`;
}

describe("shared image validation", () => {
  it.each([
    ["image/jpeg", jpeg, "jpg"],
    ["image/png", png, "png"],
    ["image/webp", webp, "webp"],
  ])("accepts valid %s data URLs", (mime, bytes, extension) => {
    const parsed = parseImageDataUrl(dataUrl(mime, bytes));
    expect(parsed.mime).toBe(mime);
    expect(parsed.extension).toBe(extension);
    expect([...parsed.bytes]).toEqual([...bytes]);
  });

  it("rejects unsupported and malformed data URLs", () => {
    expect(() => parseImageDataUrl("data:image/svg+xml,<svg/>")).toThrow();
    expect(() => parseImageDataUrl("data:image/png;base64,not-base64!")).toThrow();
    expect(() => parseImageDataUrl("data:image/gif;base64,R0lGODlh")).toThrow();
  });

  it("rejects damaged content and MIME/signature mismatches", () => {
    expect(() => validateImageBytes(Uint8Array.from([0xff, 0xd8, 0xff, 0x00]), "image/jpeg")).toThrow();
    expect(() => validateImageBytes(png, "image/jpeg")).toThrow();
    expect(() => validateImageBytes(png.slice(0, -4), "image/png")).toThrow();
  });

  it("rejects data URLs beyond the shared payload limit", () => {
    const oversized = `data:image/jpeg;base64,${"A".repeat(MAX_IMAGE_DATA_URL_LENGTH)}`;
    expect(() => parseImageDataUrl(oversized)).toThrow(/过大/);
  });
});
