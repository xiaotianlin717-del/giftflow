import { describe, expect, it } from "vitest";
import { decodeCard, encodeCard, type CardData } from "../lib/card";
import { getTemplate, templates } from "../lib/templates";
import { getCardInteraction, interactionLabels } from "../lib/card-experience";

const sample: CardData = {
  id: "gf-test",
  templateId: "birthday",
  recipient: "小林",
  sender: "朋友",
  title: "生日快乐",
  message: "愿你每天都有好心情。",
  background: getTemplate("birthday").background,
  accent: "#e98c83",
  textColor: "#713e3b",
  createdAt: "2026-12-16T00:00:00.000Z",
};

describe("card share payload", () => {
  it("round-trips UTF-8 card content", () => {
    expect(decodeCard(encodeCard(sample))).toEqual(sample);
  });

  it("returns null for malformed payloads", () => {
    expect(decodeCard("not-a-valid-payload")).toBeNull();
  });

  it("rejects untrusted CSS and invalid image data", () => {
    const unsafe = { ...sample, background: "url(https://attacker.example/pixel)" };
    expect(decodeCard(encodeCard(unsafe as CardData))).toBeNull();
    const invalidImage = { ...sample, photo: "data:image/svg+xml,<svg></svg>" };
    expect(decodeCard(encodeCard(invalidImage as CardData))).toBeNull();
  });

  it("rejects text fields beyond product limits", () => {
    const oversized = { ...sample, message: "祝".repeat(261) };
    expect(decodeCard(encodeCard(oversized as CardData))).toBeNull();
  });

  it("accepts only GiftFlow public storage image URLs", () => {
    const stored = { ...sample, photo: "https://example.supabase.co/storage/v1/object/public/giftflow-cards/123e4567-e89b-42d3-a456-426614174000/photo.jpg" };
    expect(decodeCard(encodeCard(stored))).not.toBeNull();
    const external = { ...sample, photo: "https://tracker.example/image.jpg" };
    expect(decodeCard(encodeCard(external as CardData))).toBeNull();
  });
});

describe("template catalogue", () => {
  it("contains 24 unique card themes", () => {
    expect(templates).toHaveLength(24);
    expect(new Set(templates.map((template) => template.id)).size).toBe(24);
  });

  it("falls back to the first template for unknown ids", () => {
    expect(getTemplate("unknown").id).toBe("birthday");
  });

  it("assigns every template a supported receiver interaction", () => {
    const supportedInteractions = new Set(Object.keys(interactionLabels));
    for (const template of templates) {
      expect(supportedInteractions.has(getCardInteraction(template.id))).toBe(true);
    }
  });

  it("keeps the flagship interactions distinct", () => {
    expect(getCardInteraction("love")).toBe("letter");
    expect(getCardInteraction("birthday")).toBe("gift");
    expect(getCardInteraction("birthday-night")).toBe("candle");
    expect(getCardInteraction("spring")).toBe("bloom");
    expect(getCardInteraction("moonlight")).toBe("stars");
    expect(getCardInteraction("memory-post")).toBe("album");
    expect(getCardInteraction("unknown")).toBe("letter");
  });

  it("round-trips a valid share document for every template", () => {
    for (const template of templates) {
      const card: CardData = {
        ...sample,
        id: `test-${template.id}`,
        templateId: template.id,
        title: template.title,
        message: template.message,
        background: template.background,
        accent: template.accent,
        textColor: template.textColor,
      };
      expect(decodeCard(encodeCard(card))).toEqual(card);
    }
  });
});
