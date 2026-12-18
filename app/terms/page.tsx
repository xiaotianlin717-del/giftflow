import Link from "next/link";
import { ArrowLeft, Gift } from "lucide-react";

export default function TermsPage() {
  return (
    <main className="policy-page">
      <header className="policy-header"><Link href="/" className="brand"><span className="brand-mark"><Gift size={16} /></span><span>giftflow<span className="brand-dot">.</span></span></Link><Link href="/" className="policy-back"><ArrowLeft size={14} /> 返回首页</Link></header>
      <article className="policy-content">
        <div className="eyebrow">TERMS OF USE</div>
        <h1>使用条款</h1>
        <p className="policy-updated">更新日期：2026 年 12 月 16 日</p>
        <p>使用 GiftFlow 制作、保存或分享贺卡，即表示你同意遵守本页面说明。当前版本主要用于产品体验和技术演示。</p>
        <h2>1. 合法使用</h2>
        <p>你应遵守所在地法律法规，不得利用本服务制作、存储或传播违法内容、侵害他人权益的内容、骚扰或威胁内容、欺诈信息、恶意代码，以及侵犯隐私或知识产权的材料。</p>
        <h2>2. 上传内容的权利</h2>
        <p>你应确保对上传的照片、插画、音乐及其他素材拥有必要的使用和分享权利。涉及可识别人物的照片时，应取得适当授权。请勿上传未经授权的他人作品或个人信息。</p>
        <h2>3. 分享与访问</h2>
        <p>持有完整分享链接的人可以查看对应贺卡。请在分享前检查文字和图片，并确认接收范围。云端分享可通过创建时的浏览器撤销；自包含链接由链接持有者管理，网站无法远程撤销其内容。</p>
        <h2>4. AI 生成内容</h2>
        <p>AI 生成结果可能存在错误、偏差或与现有作品相似的情况。使用者应自行检查输出内容，并确保后续使用符合适用法律、服务商政策及第三方权利要求。</p>
        <h2>5. 服务可用性</h2>
        <p>当前版本按现有功能提供，部分云端、AI 或存储功能依赖部署配置和第三方服务。服务可能因维护、配置、网络或第三方故障而暂时不可用。请自行保留重要内容的备份。</p>
        <h2>6. 责任边界</h2>
        <p>你对提交、上传和分享的内容及其使用方式负责。请勿将本服务作为存放重要文件、敏感信息或紧急通信的渠道。</p>
        <h2>7. 条款更新</h2>
        <p>随着产品功能变化，本条款可能更新。更新日期会显示在页面顶部。</p>
      </article>
    </main>
  );
}
