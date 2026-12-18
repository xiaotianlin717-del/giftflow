import { backgrounds } from "./palettes";
import { templates } from "./templates";
import { MAX_IMAGE_DATA_URL_LENGTH, parseImageDataUrl } from "./image";

export type CardData = {
  id: string;
  templateId: string;
  recipient: string;
  sender: string;
  title: string;
  message: string;
  background: string;
  accent: string;
  textColor: string;
  photo?: string;
  backgroundImage?: string;
  createdAt: string;
};

export const DRAFTS_KEY = "giftflow:drafts";
const validBackgrounds = new Set([
  ...backgrounds.map((item) => item.value),
  ...templates.map((item) => item.background),
]);
const hexColor = /^#[0-9a-f]{6}$/i;
const publicStorageUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/giftflow-cards\/[0-9a-f-]{36}\/(?:photo|background)\.(?:jpg|png|webp)$/i;

function isImageReference(value: unknown) {
  if (typeof value !== "string") return false;
  if (publicStorageUrl.test(value)) return true;
  if (value.length > MAX_IMAGE_DATA_URL_LENGTH) return false;
  try {
    parseImageDataUrl(value);
    return true;
  } catch {
    return false;
  }
}

export function isCardData(value: unknown): value is CardData {
  if (!value || typeof value !== "object") return false;
  const card = value as Record<string, unknown>;
  const templateId = typeof card.templateId === "string" ? card.templateId : "";
  const photoValid = card.photo === undefined || isImageReference(card.photo);
  const backgroundImageValid = card.backgroundImage === undefined || isImageReference(card.backgroundImage);

  return (
    typeof card.id === "string" && card.id.length > 0 && card.id.length <= 80 &&
    templates.some((template) => template.id === templateId) &&
    typeof card.recipient === "string" && card.recipient.length <= 24 &&
    typeof card.sender === "string" && card.sender.length <= 24 &&
    typeof card.title === "string" && card.title.length <= 36 &&
    typeof card.message === "string" && card.message.length <= 260 &&
    typeof card.background === "string" && validBackgrounds.has(card.background) &&
    typeof card.accent === "string" && hexColor.test(card.accent) &&
    typeof card.textColor === "string" && hexColor.test(card.textColor) &&
    photoValid && backgroundImageValid &&
    typeof card.createdAt === "string" && Number.isFinite(Date.parse(card.createdAt))
  );
}

export function readDrafts(): CardData[] {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isCardData) : [];
  } catch {
    return [];
  }
}

export function encodeCard(card: CardData) {
  const bytes = new TextEncoder().encode(JSON.stringify(card));
  let binary = "";
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export function decodeCard(value: string): CardData | null {
  if (!value || value.length > 400_000) return null;
  try {
    const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return isCardData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
