export const MAX_IMAGE_DATA_URL_LENGTH = 260_000;

const imageFormats = {
  "image/jpeg": { extension: "jpg" },
  "image/png": { extension: "png" },
  "image/webp": { extension: "webp" },
} as const;

export type SupportedImageMime = keyof typeof imageFormats;
export type SupportedImageFormat = {
  mime: SupportedImageMime;
  extension: (typeof imageFormats)[SupportedImageMime]["extension"];
};

export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageValidationError";
  }
}

function readUint32(bytes: Uint8Array, offset: number, littleEndian = false) {
  if (littleEndian) {
    return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
  }
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function ascii(bytes: Uint8Array, start: number, length: number) {
  return Array.from(bytes.subarray(start, start + length), (byte) => String.fromCharCode(byte)).join("");
}

function hasJpegStructure(bytes: Uint8Array) {
  return bytes.length >= 4 &&
    bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff &&
    bytes[bytes.length - 2] === 0xff && bytes[bytes.length - 1] === 0xd9;
}

function hasPngStructure(bytes: Uint8Array) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 45 || !signature.every((byte, index) => bytes[index] === byte)) return false;
  if (readUint32(bytes, 8) !== 13 || ascii(bytes, 12, 4) !== "IHDR") return false;

  let offset = 8;
  let foundEnd = false;
  while (offset + 12 <= bytes.length) {
    const length = readUint32(bytes, offset);
    const chunkType = ascii(bytes, offset + 4, 4);
    if (length > bytes.length - offset - 12) return false;
    offset += length + 12;
    if (chunkType === "IEND") {
      foundEnd = length === 0 && offset === bytes.length;
      break;
    }
  }
  return foundEnd;
}

function hasWebpStructure(bytes: Uint8Array) {
  if (bytes.length < 20 || ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 4) !== "WEBP") return false;
  const riffLength = readUint32(bytes, 4, true);
  const chunkLength = readUint32(bytes, 16, true);
  return riffLength + 8 === bytes.length && chunkLength <= bytes.length - 20;
}

export function isValidBase64(value: string) {
  if (!value.length || value.length % 4 !== 0) return false;
  const padding = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
  const contentLength = value.length - padding;
  for (let index = 0; index < contentLength; index += 1) {
    const code = value.charCodeAt(index);
    if (
      !(code >= 65 && code <= 90) &&
      !(code >= 97 && code <= 122) &&
      !(code >= 48 && code <= 57) &&
      code !== 43 && code !== 47
    ) return false;
  }
  for (let index = contentLength; index < value.length; index += 1) {
    if (value.charCodeAt(index) !== 61) return false;
  }
  return true;
}

export function validateImageBytes(bytes: Uint8Array, declaredMime: string): SupportedImageFormat {
  if (!Object.hasOwn(imageFormats, declaredMime)) {
    throw new ImageValidationError("仅支持 JPEG、PNG 或 WebP 图片。");
  }
  if (bytes.length === 0) throw new ImageValidationError("图片内容为空。");

  const mime = declaredMime as SupportedImageMime;
  const valid = mime === "image/jpeg"
    ? hasJpegStructure(bytes)
    : mime === "image/png"
      ? hasPngStructure(bytes)
      : hasWebpStructure(bytes);
  if (!valid) throw new ImageValidationError("图片内容损坏或与声明的格式不一致。");

  return { mime, ...imageFormats[mime] };
}

export function parseImageDataUrl(value: unknown, maxLength = MAX_IMAGE_DATA_URL_LENGTH) {
  if (typeof value !== "string" || value.length > maxLength) {
    throw new ImageValidationError("图片数据过大或格式无效。");
  }
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]*={0,2})$/i.exec(value);
  if (!match) throw new ImageValidationError("图片 Data URL 格式无效。");

  const mime = match[1].toLowerCase();
  const encoded = match[2];
  if (!isValidBase64(encoded)) throw new ImageValidationError("图片 Base64 编码无效。");
  let binary: string;
  try {
    binary = atob(encoded);
  } catch {
    throw new ImageValidationError("图片 Base64 编码无效。");
  }
  if (btoa(binary) !== encoded) throw new ImageValidationError("图片 Base64 编码无效。");

  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const format = validateImageBytes(bytes, mime);
  return { ...format, bytes, dataUrl: value };
}

export function imageDataUrlFromBytes(bytes: Uint8Array, mime: string) {
  validateImageBytes(bytes, mime);
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}
