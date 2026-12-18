"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Gift, Heart, RotateCcw, Sparkles } from "lucide-react";
import { CardData } from "@/lib/card";
import { getTemplate } from "@/lib/templates";
import { CardInteraction, getCardInteraction, interactionLabels } from "@/lib/card-experience";
import { AmbientAudio } from "@/components/ambient-audio";

const starPositions = [
  { left: "18%", top: "22%" },
  { left: "45%", top: "15%" },
  { left: "76%", top: "26%" },
  { left: "29%", top: "56%" },
  { left: "66%", top: "62%" },
];

function InteractionArtwork({
  interaction,
  activeStars,
  onStarClick,
}: {
  interaction: CardInteraction;
  activeStars: number[];
  onStarClick: (index: number) => void;
}) {
  return (
    <div className={`receiver-artwork artwork-${interaction}`} aria-label="贺卡主题插画">
      <span className="artwork-halo" />
      <span className="artwork-orbit artwork-orbit-one" />
      <span className="artwork-orbit artwork-orbit-two" />
      {interaction === "stars" ? (
        <div className="star-field" aria-label="点亮三颗星星">
          {starPositions.map((position, index) => (
            <button
              aria-label={`星星 ${index + 1}${activeStars.includes(index) ? "，已点亮" : "，点亮"}`}
              aria-pressed={activeStars.includes(index)}
              className={`interactive-star ${activeStars.includes(index) ? "is-lit" : ""}`}
              disabled={activeStars.length >= 3}
              key={index}
              onClick={() => onStarClick(index)}
              style={position}
              type="button"
            >
              ✦
            </button>
          ))}
        </div>
      ) : (
        <>
          <span className="artwork-motif motif-one" aria-hidden="true">{interaction === "candle" || interaction === "gift" ? "♔" : "✿"}</span>
          <span className="artwork-motif motif-two" aria-hidden="true">{interaction === "album" ? "▧" : "✦"}</span>
          <span className="artwork-motif motif-three" aria-hidden="true">{interaction === "aurora" ? "☾" : "❋"}</span>
          {interaction === "gift" && <span className="artwork-gift" aria-hidden="true"><i /><b /></span>}
          {interaction === "candle" && <span className="artwork-candle" aria-hidden="true"><i /></span>}
          {interaction === "album" && <span className="artwork-frame" aria-hidden="true">OUR<br />MOMENTS</span>}
          {interaction === "bloom" && <span className="artwork-stem" aria-hidden="true">❀</span>}
        </>
      )}
      <span className="artwork-caption">{interaction === "stars" ? `${activeStars.length} / 3 STARS LIT` : "A LITTLE WORLD, MADE FOR YOU"}</span>
    </div>
  );
}

export function SharedCardView({ card }: { card: CardData }) {
  const [opened, setOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [activeStars, setActiveStars] = useState<number[]>([]);
  const [replayKey, setReplayKey] = useState(0);
  const template = getTemplate(card.templateId);
  const interaction = getCardInteraction(card.templateId);
  const cardBackground = card.backgroundImage
    ? `linear-gradient(rgba(255,255,255,.12), rgba(255,255,255,.12)), url("${card.backgroundImage}") center/cover`
    : card.background;

  function lightStar(index: number) {
    if (activeStars.includes(index) || activeStars.length >= 3) return;
    const next = [...activeStars, index];
    setActiveStars(next);
    if (next.length >= 3) setRevealed(true);
  }

  function replay() {
    setOpened(false);
    setRevealed(false);
    setActiveStars([]);
    setReplayKey((key) => key + 1);
  }

  return (
    <main className={`shared-page receiver-page experience-${interaction}`}>
      <header className="shared-header">
        <Link href="/" className="brand"><span className="brand-mark"><Gift size={16} /></span><span>giftflow<span className="brand-dot">.</span></span></Link>
        <span>MADE WITH A LITTLE LOVE</span>
      </header>
      <div className="receiver-main">
        <div className="receiver-intro">
          <div className="eyebrow">{template.label} · A DIGITAL GIFT</div>
          <p>JUST FOR {card.recipient || "YOU"}</p>
          <h1>{opened ? "这份心意，" : "有人为你准备了"}<em>{opened ? "现在只属于你。" : "请慢慢打开。"}</em></h1>
          <span>{opened ? "跟随一个小小的互动，收下这份祝福。" : "留一点时间，打开这份特别的礼物。"}</span>
        </div>

        {!opened ? (
          <button
            aria-expanded={opened}
            className="receiver-envelope"
            onClick={() => setOpened(true)}
            style={{ background: cardBackground, color: card.textColor }}
            type="button"
          >
            <span className="envelope-paper-texture" />
            <span className="envelope-flap" />
            <span className="envelope-stamp">{template.decoration}</span>
            <span className="envelope-recipient">A NOTE FOR {card.recipient || "SOMEONE SPECIAL"}</span>
            <span className="envelope-seal">✳</span>
            <span className="envelope-open-prompt">点击火漆，打开这份心意 <span aria-hidden="true">↗</span></span>
          </button>
        ) : (
          <motion.article
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            className={`receiver-letter theme-${interaction} ${revealed ? "is-revealed" : ""}`}
            initial={{ opacity: 0, y: 24, rotate: -1 }}
            key={replayKey}
            style={{ background: cardBackground, color: card.textColor }}
            transition={{ duration: 0.65, ease: [0.2, 0.75, 0.25, 1] }}
          >
            <div className="receiver-letter-frame">
              <div className="receiver-letter-top"><span>{template.label}</span><span>✳</span></div>
              <InteractionArtwork interaction={interaction} activeStars={activeStars} onStarClick={lightStar} />
              {revealed ? (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="receiver-message"
                  initial={{ opacity: 0, y: 16 }}
                  transition={{ duration: 0.55 }}
                >
                  {card.photo && <img className="receiver-photo" src={card.photo} alt="发送者为这份贺卡添加的照片" />}
                  <span className="receiver-to">TO {card.recipient || "YOU"}</span>
                  <h2>{card.title}</h2>
                  <p>{card.message}</p>
                  <span className="receiver-from">WITH LOVE, {card.sender || "YOUR FRIEND"}</span>
                </motion.div>
              ) : (
                <div className="receiver-prompt">
                  <h2>{interaction === "stars" ? "把星星，一颗一颗点亮。" : "一份小小的惊喜，正等你发现。"}</h2>
                  {interaction !== "stars" && (
                    <button className="receiver-action" onClick={() => setRevealed(true)} type="button">
                      {interactionLabels[interaction]} <span aria-hidden="true">↗</span>
                    </button>
                  )}
                  <button className="receiver-skip" onClick={() => setRevealed(true)} type="button">直接阅读完整祝福</button>
                </div>
              )}
              <div className="receiver-letter-bottom"><span>GIFT FLOW · {new Date(card.createdAt).getFullYear()}</span><Heart size={13} /></div>
            </div>
          </motion.article>
        )}

        {opened && (
          <div className="receiver-controls">
            <AmbientAudio />
            {revealed && <button className="receiver-replay" onClick={replay} type="button"><RotateCcw size={14} /> 再体验一次</button>}
          </div>
        )}
        <div className="receiver-footnote"><Sparkles size={14} /><span>{revealed ? "愿这份心意，为你留下一点特别的回忆。" : opened ? "你也可以跳过互动，直接阅读完整祝福。" : "一份心意，正在路上。"}</span></div>
      </div>
      <footer className="shared-footer"><span>AN ONLINE GIFT BY GIFTFLOW</span><Link href="/create">也为重要的人制作一份 <ArrowLeft size={13} /></Link></footer>
    </main>
  );
}
