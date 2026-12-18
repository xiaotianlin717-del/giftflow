export type CardInteraction =
  | "letter"
  | "stars"
  | "gift"
  | "candle"
  | "bloom"
  | "album"
  | "glow"
  | "aurora"
  | "fireworks"
  | "snowfall";

const interactionByTemplate: Record<string, CardInteraction> = {
  love: "letter",
  diary: "letter",
  apology: "letter",
  birthday: "gift",
  "birthday-night": "candle",
  spring: "bloom",
  "mothers-day": "bloom",
  "fathers-day": "album",
  "memory-post": "album",
  "school-days": "album",
  friendship: "album",
  "friendship-collage": "album",
  graduation: "stars",
  anime: "stars",
  "moonlight": "stars",
  champagne: "glow",
  aurora: "aurora",
  ocean: "aurora",
  newyear: "fireworks",
  christmas: "snowfall",
};

export function getCardInteraction(templateId: string): CardInteraction {
  return interactionByTemplate[templateId] ?? "letter";
}

export const interactionLabels: Record<CardInteraction, string> = {
  letter: "拆开这封信",
  stars: "点亮星星",
  gift: "拆开这份礼物",
  candle: "吹灭蜡烛，许个愿",
  bloom: "让花园绽放",
  album: "翻开一页回忆",
  glow: "揭开鎏金祝福",
  aurora: "穿过极光",
  fireworks: "点亮新年烟火",
  snowfall: "接住一片雪花",
};
