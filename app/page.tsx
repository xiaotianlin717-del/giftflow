import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Gift, Heart, Sparkles, WandSparkles } from "lucide-react";
import { templates } from "@/lib/templates";

export default function HomePage() {
  return (
    <main>
      <header className="site-header shell">
        <Link href="/" className="brand"><span className="brand-mark"><Gift size={17} strokeWidth={1.8} /></span><span>giftflow<span className="brand-dot">.</span></span></Link>
        <nav className="main-nav"><a href="#templates">灵感模板</a><a href="#how-it-works">如何制作</a><Link href="/my-cards">我的作品</Link></nav>
        <Link href="/create" className="button button-dark button-small">开始创作 <ArrowUpRight size={15} /></Link>
      </header>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A LITTLE THOUGHT, A LOT OF JOY</div>
          <h1>把心意，做成<br /><em>一份小小的惊喜。</em></h1>
          <p className="hero-description">一张电子贺卡，可以装下很多话。挑选喜欢的设计，写下专属祝福，让每一次表达都更有温度。</p>
          <div className="hero-actions"><Link href="/create" className="button button-dark">制作一张贺卡 <ArrowRight size={16} /></Link><a href="#templates" className="text-link">先看看灵感 <ArrowDownRight size={16} /></a></div>
          <div className="hero-note"><div className="avatar-stack"><span>✿</span><span>♡</span><span>✦</span></div><span>给重要的人，一点特别的仪式感</span></div>
        </div>
        <div className="hero-art" aria-label="电子贺卡展示">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="floating-note note-top">made with love <Heart size={12} fill="currentColor" /></div>
          <div className="hero-card-back" />
          <div className="hero-card">
            <div className="hero-card-top"><span>FOR SOMEONE SPECIAL</span><span>✳</span></div>
            <div className="hero-flower">✿</div>
            <div className="hero-card-message">a day<br />to celebrate<span>.</span></div>
            <div className="hero-card-bottom"><span>JUST FOR YOU</span><span>2026</span></div>
          </div>
          <div className="floating-note note-bottom"><Sparkles size={13} /> a little happiness</div>
          <div className="art-spark spark-a">✳</div><div className="art-spark spark-b">✧</div>
        </div>
      </section>

      <section className="trust-strip"><div className="shell trust-inner"><span>MAKE IT YOURS</span><i /> <span>SHARE THE FEELING</span><i /> <span>KEEP THE MOMENT</span><i /> <span>MADE FOR EVERY OCCASION</span></div></section>

      <section className="section shell" id="templates">
        <div className="section-heading"><div><div className="eyebrow">FIND YOUR MOMENT</div><h2>每一种心意，<em>都有自己的样子。</em></h2></div><Link href="/create" className="text-link">浏览全部模板 <ArrowUpRight size={16} /></Link></div>
        <div className="template-grid">
          {templates.map((template, index) => (
            <Link href={`/create?template=${template.id}`} className={`template-tile tile-${index + 1}`} key={template.id}>
              <div className="template-art" style={{ background: template.background, color: template.textColor }}>
                <span className="tile-label">{template.label}</span><span className="tile-decoration">{template.decoration}</span>
                <span className="tile-title">{template.title}</span><span className="tile-footer">A CARD BY GIFTFLOW</span>
              </div>
              <div className="template-meta"><div><strong>{template.name}</strong><span>{template.description}</span></div><span className="tile-arrow"><ArrowUpRight size={16} /></span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works"><div className="shell how-inner"><div className="how-intro"><div className="eyebrow">THOUGHTFUL BY DESIGN</div><h2>三步，把想说的话<br /><em>变成一份礼物。</em></h2><p>不需要设计经验，从一份灵感开始，剩下的交给 GiftFlow。</p><Link href="/create" className="button button-dark">现在开始 <ArrowRight size={16} /></Link></div><div className="steps"><div className="step"><span className="step-number">01</span><div className="step-icon"><Gift size={20} /></div><div><h3>挑选一份喜欢的设计</h3><p>从不同主题和风格中，找到最适合这份心意的模板。</p></div></div><div className="step"><span className="step-number">02</span><div className="step-icon"><WandSparkles size={20} /></div><div><h3>写下专属的祝福</h3><p>编辑文字、上传照片，调整颜色和细节，让它真正属于你。</p></div></div><div className="step"><span className="step-number">03</span><div className="step-icon"><Heart size={20} /></div><div><h3>分享这份小小惊喜</h3><p>生成专属链接和二维码，让重要的人随时打开这份心意。</p></div></div></div></div></section>

      <section className="closing shell"><div className="closing-mark">✳</div><p>THE BEST GIFTS ARE MADE OF THOUGHTS.</p><h2>下一份惊喜，<em>从这里开始。</em></h2><Link href="/create" className="button button-dark">制作我的贺卡 <ArrowUpRight size={16} /></Link></section>
      <footer className="site-footer shell"><Link href="/" className="brand"><span className="brand-mark"><Gift size={16} /></span><span>giftflow<span className="brand-dot">.</span></span></Link><span>把心意，认真交付。 © 2026 GiftFlow</span><div><Link href="/my-cards">我的作品</Link><Link href="/privacy">隐私说明</Link><Link href="/terms">使用条款</Link><a href="#templates">模板灵感</a></div></footer>
    </main>
  );
}
