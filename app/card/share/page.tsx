"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Gift } from "lucide-react";
import { decodeCard, CardData } from "@/lib/card";
import { SharedCardView } from "@/components/shared-card-view";

export default function SharedCardPage() {
  const [card, setCard] = useState<CardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("data");
    if (data) setCard(decodeCard(data));
    setLoading(false);
  }, []);

  if (loading) return <main className="shared-page"><div className="shared-error">正在打开这份心意…</div></main>;
  if (!card) return <main className="shared-page"><div className="shared-error"><Gift size={30} /><h1>这份贺卡暂时无法打开</h1><p>请检查分享链接是否完整。</p><Link href="/" className="button button-dark">返回 GiftFlow <ArrowLeft size={15} /></Link></div></main>;
  return <SharedCardView card={card} />;
}
