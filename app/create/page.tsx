"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Copy, Download, ImagePlus, Link2, Music2, Sparkles, Upload, WandSparkles, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getTemplate, templates } from "@/lib/templates";
import { CardData, DRAFTS_KEY, encodeCard, isCardData, readDrafts } from "@/lib/card";
import { backgrounds } from "@/lib/palettes";
import { MAX_IMAGE_DATA_URL_LENGTH, parseImageDataUrl } from "@/lib/image";

type BackgroundChoice = { name: string; value: string; accent: string; text: string };

function compressImage(image: HTMLImageElement, maxEdge: number, initialQuality: number) {
  const qualities = [initialQuality, 0.52, 0.4, 0.3];
  const edgeSizes = [maxEdge, Math.round(maxEdge * 0.75), Math.round(maxEdge * 0.5)];
  for (const edge of edgeSizes) {
    const scale = Math.min(1, edge / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("无法处理图片");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of qualities) {
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH) {
        parseImageDataUrl(dataUrl);
        return dataUrl;
      }
    }
  }
  throw new Error("压缩后的图片仍然过大，请选择更小的图片。");
}

export default function CreatePage() {
  const [templateId, setTemplateId] = useState("birthday");
  const [recipient, setRecipient] = useState("亲爱的你");
  const [sender, setSender] = useState("一位想念你的人");
  const [title, setTitle] = useState("今天，主角是你。");
  const [message, setMessage] = useState("愿新的一岁，心里有光，眼里有笑。去做喜欢的事，去见想见的人。生日快乐！");
  const [background, setBackground] = useState<BackgroundChoice>(backgrounds[0]);
  const [photo, setPhoto] = useState<string | undefined>();
  const [backgroundImage, setBackgroundImage] = useState<string | undefined>();
  const [cardId, setCardId] = useState(() => `gf-${Date.now().toString(36)}`);
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString());
  const [showShare, setShowShare] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [shareOwnerToken, setShareOwnerToken] = useState("");
  const [revokeLoading, setRevokeLoading] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const draftId = query.get("draft");
    if (draftId) {
      const draft = readDrafts().find((item) => item.id === draftId);
      if (draft && isCardData(draft)) {
        setCardId(draft.id); setCreatedAt(draft.createdAt); setTemplateId(draft.templateId);
        setRecipient(draft.recipient); setSender(draft.sender); setTitle(draft.title); setMessage(draft.message);
        setPhoto(draft.photo); setBackgroundImage(draft.backgroundImage);
        const found = backgrounds.find((item) => item.value === draft.background) ?? backgrounds[0];
        setBackground({ ...found, value: draft.background, accent: draft.accent, text: draft.textColor });
        return;
      }
    }
    const selected = query.get("template");
    if (selected) applyTemplate(selected);
  }, []);

  function applyTemplate(id: string) {
    const template = getTemplate(id);
    setTemplateId(template.id); setTitle(template.title); setMessage(template.message); setBackgroundImage(undefined);
    const found = backgrounds.find((item) => item.accent === template.accent) ?? backgrounds[0];
    setBackground({ ...found, value: template.background, accent: template.accent, text: template.textColor });
  }

  const card: CardData = useMemo(() => ({
    id: cardId, templateId, recipient, sender, title, message,
    background: background.value, accent: background.accent, textColor: background.text,
    photo, backgroundImage, createdAt
  }), [cardId, createdAt, templateId, recipient, sender, title, message, background, photo, backgroundImage]);

  function saveDraft() {
    try {
      const current = readDrafts();
      const next = [card, ...current.filter((item) => item.id !== card.id)].slice(0, 12);
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(next));
      setSaved(true); window.setTimeout(() => setSaved(false), 2200);
    } catch {
      setSaved(false);
      alert("本地存储空间不足，请移除部分旧作品或压缩照片后重试。");
    }
  }

  async function createShare() {
    if (shareLoading) return;
    setShareLoading(true); setShareNotice(""); setShareOwnerToken("");
    let url = "";
    try {
      const response = await fetch("/api/cards", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ card }),
      });
      const result = await response.json();
      if (response.ok && typeof result.id === "string") {
        url = `${window.location.origin}/card/${result.id}`;
        if (typeof result.ownerToken === "string") {
          setShareOwnerToken(result.ownerToken);
          try { localStorage.setItem(`giftflow:share-owner:${result.id}`, result.ownerToken); } catch { /* the current session can still revoke this share */ }
        }
        setShareNotice("贺卡已保存到云端。任何获得完整链接的人都可以查看这份贺卡。");
      } else {
        const payload = encodeCard(card);
        if (payload.length > 400_000) throw new Error("图片数据较大，请移除一张图片后再生成分享链接。");
        url = `${window.location.origin}/card/share#data=${payload}`;
        setShareNotice("云端存储暂未就绪，已生成自包含分享链接。持有完整链接的人可以查看贺卡。");
      }
    } catch (error) {
      const payload = encodeCard(card);
      if (payload.length > 400_000) {
        setShareLoading(false);
        alert(error instanceof Error ? error.message : "图片数据较大，请减少图片后重试。");
        return;
      }
      url = `${window.location.origin}/card/share#data=${payload}`;
      setShareNotice("当前使用自包含分享链接。持有完整链接的人可以查看贺卡。");
    }
    setShareUrl(url); setShowShare(true); setShareLoading(false);
  }

  async function revokeShare() {
    if (!shareOwnerToken || !shareUrl) return;
    const match = shareUrl.match(/\/card\/([0-9a-f-]{36})$/i);
    if (!match) return;
    if (!window.confirm("确定撤销这张云端贺卡的分享链接吗？撤销后，原链接将无法打开。")) return;
    setRevokeLoading(true);
    try {
      const response = await fetch(`/api/cards/${match[1]}`, {
        method: "DELETE", headers: { "x-share-owner-token": shareOwnerToken },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "撤销分享失败");
      localStorage.removeItem(`giftflow:share-owner:${match[1]}`);
      setShareOwnerToken("");
      setShowShare(false);
      setShareUrl("");
      alert("云端分享链接已撤销。");
    } catch (error) {
      alert(error instanceof Error ? error.message : "撤销分享失败，请稍后重试。");
    } finally {
      setRevokeLoading(false);
    }
  }

  async function copyShare() {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement("textarea");
      input.value = shareUrl; input.style.position = "fixed"; input.style.opacity = "0";
      document.body.appendChild(input); input.select();
      const copied = document.execCommand("copy"); input.remove();
      if (!copied) { alert("复制失败，请手动选择并复制链接。"); return; }
    }
    setCopied(true); window.setTimeout(() => setCopied(false), 1800);
  }

  function uploadPhoto(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { alert("请上传 JPG、PNG 或 WebP 图片。"); return; }
    if (file.size > 5 * 1024 * 1024) { alert("图片大小请控制在 5MB 以内。"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        try {
          setPhoto(compressImage(image, 640, 0.64));
        } catch (error) {
          alert(error instanceof Error ? error.message : "图片处理失败，请重试。");
        }
      };
      image.onerror = () => alert("图片读取失败，请选择有效的 JPG、PNG 或 WebP 图片。");
      image.src = String(reader.result);
    };
    reader.onerror = () => alert("无法读取所选图片，请重试。");
    reader.readAsDataURL(file);
  }

  async function compressDataUrl(dataUrl: string) {
    return new Promise<string>((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        try {
          resolve(compressImage(image, 600, 0.58));
        } catch (error) {
          reject(error);
        }
      };
      image.onerror = () => reject(new Error("图片读取失败"));
      image.src = dataUrl;
    });
  }

  async function generateBackground() {
    if (!aiPrompt.trim()) { setAiMessage("先写一句你想要的画面描述吧。"); return; }
    setAiLoading(true); setAiMessage("");
    try {
      const response = await fetch("/api/ai/background", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt.trim() }),
      });
      const result = await response.json();
      if (!response.ok || typeof result.imageDataUrl !== "string") {
        const message = typeof result.error === "string"
          ? result.error
          : typeof result.error?.message === "string"
            ? result.error.message
            : "图片生成暂时不可用";
        throw new Error(message);
      }
      setBackgroundImage(await compressDataUrl(result.imageDataUrl));
      setAiMessage("AI 插画已生成并应用到贺卡背景。");
    } catch (error) {
      setAiMessage(error instanceof Error ? error.message : "生成失败，请稍后重试。");
    } finally {
      setAiLoading(false);
    }
  }

  const currentTemplate = getTemplate(templateId);

  return (
    <main className="editor-page">
      <header className="editor-header"><Link href="/" className="brand"><span className="brand-mark"><ArrowLeft size={16} /></span><span>giftflow<span className="brand-dot">.</span></span></Link><div className="editor-breadcrumb"><span>创作中心</span><span>/</span><strong>新建贺卡</strong></div><div className="editor-header-actions"><Link href="/my-cards" className="quiet-link">我的作品</Link><button className="button button-dark button-small" onClick={saveDraft}>{saved ? <Check size={15} /> : <Download size={15} />}{saved ? "已保存" : "保存草稿"}</button></div></header>
      <div className={`editor-layout ${showMobilePreview ? "mobile-show-preview" : ""}`}>
        <aside className="editor-sidebar">
          <div className="editor-side-heading"><div><div className="eyebrow">YOUR CREATION</div><h1>制作一份心意</h1></div><span className="step-count">01 <i>/</i> 03</span></div>
          <div className="editor-group"><div className="group-title"><span>01</span><h2>选择主题</h2></div><div className="mini-template-list">{templates.map((item) => <button key={item.id} className={`mini-template ${templateId === item.id ? "active" : ""}`} onClick={() => applyTemplate(item.id)}><span className="mini-swatch" style={{ background: item.background }}><b>{item.decoration}</b></span><span>{item.name}</span>{templateId === item.id && <Check size={14} />}</button>)}</div></div>
          <div className="editor-group"><div className="group-title"><span>02</span><h2>写下祝福</h2></div><label className="field-label">送给谁 <input value={recipient} onChange={(e) => setRecipient(e.target.value)} maxLength={24} placeholder="填写收卡人的名字" /></label><label className="field-label">贺卡标题 <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={36} /></label><label className="field-label">祝福内容 <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} maxLength={260} /><span className="char-count">{message.length}/260</span></label><label className="field-label">来自 <input value={sender} onChange={(e) => setSender(e.target.value)} maxLength={24} /></label></div>
          <div className="editor-group"><div className="group-title"><span>03</span><h2>调整氛围</h2></div><div className="field-label">背景配色<div className="swatch-row">{backgrounds.map((item) => <button key={item.name} title={item.name} aria-label={item.name} className={`color-swatch ${background.name === item.name ? "selected" : ""}`} style={{ background: item.value }} onClick={() => { setBackground(item); setBackgroundImage(undefined); }} />)}</div></div><div className="field-label">添加一张照片<button className="upload-button" onClick={() => fileRef.current?.click()}><ImagePlus size={16} />{photo ? "更换照片" : "上传本地图片"}<Upload size={14} /></button><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => uploadPhoto(e.target.files?.[0])} /></div>{photo && <button className="remove-photo" onClick={() => setPhoto(undefined)}><X size={13} />移除照片</button>}</div>
          <div className="editor-group ai-group"><div className="group-title"><span><Sparkles size={13} /></span><h2>AI 背景灵感</h2><small>AI IMAGE LAB</small></div><textarea rows={2} placeholder="例如：柔和的奶油色花园，点缀手绘小花……" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} /><button className="ai-button" onClick={generateBackground} disabled={aiLoading}><WandSparkles size={15} />{aiLoading ? "正在生成…" : "生成 AI 插画背景"}</button>{aiMessage && <p className="ai-hint">{aiMessage}</p>}</div>
          <div className="sidebar-bottom"><span><Music2 size={14} />音乐与高级动效将在后续版本开放</span></div>
        </aside>

        <section className="preview-workspace"><div className="preview-topbar"><div><span className="live-dot" />实时预览 <span className="preview-caption">编辑内容会自动同步</span></div><div className="preview-controls"><span>桌面预览</span><ChevronDown size={14} /></div></div><div className="preview-stage"><div className="stage-decoration stage-left">✧</div><div className="stage-decoration stage-right">✳</div><div className="card-preview" style={{ background: backgroundImage ? `linear-gradient(rgba(255,255,255,.18), rgba(255,255,255,.18)), url("${backgroundImage}") center/cover` : background.value, color: background.text }}><div className="preview-card-inner"><div className="preview-card-header"><span>{currentTemplate.label}</span><span>{currentTemplate.decoration}</span></div>{photo && <div className="preview-photo"><img src={photo} alt="贺卡照片" /></div>}<div className="preview-flower">{currentTemplate.decoration}</div><div className="preview-recipient">TO {recipient || "SOMEONE SPECIAL"}</div><h2>{title || "写下一句祝福"}</h2><p>{message || "你的祝福内容会出现在这里。"}</p><div className="preview-card-footer"><span>WITH LOVE,</span><strong>{sender || "YOUR FRIEND"}</strong></div></div><div className="preview-glow" /></div><div className="preview-caption-bottom">A LITTLE CARD, MADE WITH A LOT OF THOUGHT.</div></div><div className="preview-bottom"><div className="preview-tip"><span className="tip-star">✦</span><span>每一份心意，都值得被认真设计。</span></div><button className="button button-dark" onClick={createShare} disabled={shareLoading}>{shareLoading ? "正在生成…" : "预览并分享"} <ArrowRight size={16} /></button></div></section>
      </div>

      {showShare && <div className="modal-backdrop" onClick={() => setShowShare(false)}><div className="share-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" aria-label="关闭分享窗口" onClick={() => setShowShare(false)}><X size={18} /></button><div className="modal-icon"><Link2 size={20} /></div><div className="eyebrow">READY TO SHARE</div><h2>这份心意，准备送达。</h2><p>专属贺卡链接已经生成。复制链接或扫描二维码，即可在其他设备打开。</p>{shareNotice && <p className="share-notice">{shareNotice}</p>}{shareUrl.length <= 2400 ? <div className="qr-wrap"><QRCodeSVG value={shareUrl} size={148} level="M" includeMargin /></div> : <div className="qr-too-long">这张贺卡包含图片，分享链接较长。请使用下方复制链接的方式分享。</div>}<div className="share-url"><span>{shareUrl}</span><button onClick={copyShare}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "已复制" : "复制"}</button></div><div className="modal-footnote">任何获得完整分享链接的人都可以查看贺卡。自包含链接的内容保存在链接本身，无法远程撤销；云端链接可由创建它的浏览器撤销。</div>{shareOwnerToken && <button className="revoke-share-button" onClick={revokeShare} disabled={revokeLoading}>{revokeLoading ? "正在撤销…" : "撤销云端分享链接"}</button>}</div></div>}
      <button className="mobile-preview-fab" onClick={() => { const next = !showMobilePreview; setShowMobilePreview(next); if (next) window.setTimeout(() => document.querySelector(".preview-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); else window.scrollTo({ top: 0, behavior: "smooth" }); }}>{showMobilePreview ? "返回编辑" : "查看预览"}</button>
    </main>
  );
}
