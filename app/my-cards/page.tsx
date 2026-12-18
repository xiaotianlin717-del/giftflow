"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Gift, Plus } from "lucide-react";
import { CardData, readDrafts } from "@/lib/card";
import { getTemplate } from "@/lib/templates";

export default function MyCardsPage() {
  const [cards, setCards] = useState<CardData[]>([]);
  useEffect(() => { setCards(readDrafts()); }, []);
  return <main className="my-cards-page"><header className="editor-header"><Link href="/" className="brand"><span className="brand-mark"><ArrowLeft size={16} /></span><span>giftflow<span className="brand-dot">.</span></span></Link><div className="editor-breadcrumb"><span>创作中心</span><span>/</span><strong>我的作品</strong></div><Link href="/create" className="button button-dark button-small"><Plus size={15} />新建贺卡</Link></header><section className="my-cards-content"><div className="eyebrow">YOUR LITTLE COLLECTION</div><h1>收藏每一份<span>心意。</span></h1><p>你保存的贺卡草稿，会在这里等你继续完成。</p>{cards.length ? <div className="saved-grid">{cards.map((card) => { const template = getTemplate(card.templateId); return <Link href={`/create?draft=${encodeURIComponent(card.id)}`} key={card.id} className="saved-card"><div className="saved-card-art" style={{ background: card.background, color: card.textColor }}><span>{template.label}</span><strong>{card.title}</strong><i>{template.decoration}</i></div><div className="saved-card-meta"><strong>{card.recipient || "未填写收件人"}</strong><span>{new Date(card.createdAt).toLocaleDateString("zh-CN")}</span><ArrowUpRight size={15} /></div></Link>; })}</div> : <div className="empty-state"><div className="empty-icon"><Gift size={28} /></div><h2>这里还空着。</h2><p>从一张喜欢的模板开始，保存你的第一份心意。</p><Link href="/create" className="button button-dark">制作第一张贺卡 <ArrowUpRight size={15} /></Link></div>}</section></main>;
}
