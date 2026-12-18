"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Gift } from "lucide-react";
import { CardData, isCardData } from "@/lib/card";
import { SharedCardView } from "@/components/shared-card-view";

export default function CloudSharedCardPage() {
  const params = useParams<{ id: string }>();
  const [card, setCard] = useState<CardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/cards/${encodeURIComponent(params.id)}`, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !isCardData(result.card)) throw new Error(result.error || "贺卡暂时无法打开。");
        setCard(result.card);
      })
      .catch((error) => {
        if (error instanceof Error && error.name !== "AbortError") setCard(null);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [params.id]);

  if (loading) return <main className="shared-page"><div className="shared-error">正在打开这份心意…</div></main>;
  if (!card) return <main className="shared-page"><div className="shared-error"><Gift size={30} /><h1>这份贺卡暂时无法打开</h1><p>分享链接可能已失效，请联系发送者获取新链接。</p><Link href="/" className="button button-dark">返回 GiftFlow <ArrowLeft size={15} /></Link></div></main>;
  return <SharedCardView card={card} />;
}
