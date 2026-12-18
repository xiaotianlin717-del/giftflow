import Link from "next/link";
import { ArrowLeft, Gift } from "lucide-react";

export default function PrivacyPage() {
  return (
    <main className="policy-page">
      <header className="policy-header"><Link href="/" className="brand"><span className="brand-mark"><Gift size={16} /></span><span>giftflow<span className="brand-dot">.</span></span></Link><Link href="/" className="policy-back"><ArrowLeft size={14} /> 返回首页</Link></header>
      <article className="policy-content">
        <div className="eyebrow">PRIVACY NOTICE</div>
        <h1>隐私说明</h1>
        <p className="policy-updated">更新日期：2026 年 12 月 16 日</p>
        <p>GiftFlow 用于制作和分享个性化电子贺卡。本说明介绍当前版本处理信息的方式。项目处于迭代阶段，正式公开运营前会根据实际服务配置继续更新本说明。</p>
        <h2>1. 当前版本收集和存储的信息</h2>
        <ul>
          <li><strong>本地草稿：</strong>贺卡文字、模板选择和压缩后的图片保存在当前浏览器的 localStorage 中。清理浏览器数据可能导致草稿丢失。</li>
          <li><strong>自包含分享：</strong>未启用云端存储时，贺卡内容编码在分享链接的 URL 片段中。浏览器通常不会把片段发送给网站服务器，但任何获得完整链接的人都可以查看内容。</li>
          <li><strong>云端分享：</strong>部署方配置 Supabase 后，用户主动生成云端分享时，贺卡内容会保存到数据库，图片会保存到公开存储桶。随机分享链接属于不公开列出、持链接可访问的内容。</li>
          <li><strong>AI 图片生成：</strong>用户主动提交描述时，提示词会发送到部署方配置的图片生成服务商处理。服务商的数据处理方式以其隐私政策和服务条款为准。</li>
        </ul>
        <h2>2. 分享范围与撤销</h2>
        <p>分享链接相当于访问凭证。请仅分享给预期接收者，并避免在贺卡中填写身份证号、住址、联系方式、账号凭证或其他敏感信息。云端分享可在创建它的浏览器中使用“撤销云端分享链接”功能；创建时生成的管理凭证保存在该浏览器中，清理站点数据可能导致管理凭证丢失。自包含分享链接的内容位于链接本身，无法由网站远程撤销。</p>
        <h2>3. 图片和内容</h2>
        <p>上传图片会在浏览器中缩放并重新编码后用于贺卡。请确保你拥有上传和分享图片的合法权利，并已取得图片中可识别人物所需的授权。</p>
        <h2>4. 安全措施</h2>
        <p>服务端密钥仅通过服务端环境变量读取；接口对输入格式、图片类型和大小进行校验。云端分享使用随机标识，数据库访问通过服务端接口处理。互联网服务仍存在技术风险，请避免上传高度敏感内容。</p>
        <h2>5. 联系和数据请求</h2>
        <p>当前版本未提供账号体系和在线客服入口。自包含链接由持有者自行管理；云端分享可通过创建时的浏览器撤销。若部署方后续提供联系渠道，将在此处更新。</p>
        <h2>6. 说明更新</h2>
        <p>当存储方式、第三方服务或功能发生变化时，本页面会同步更新。继续使用前，请阅读最新版本。</p>
      </article>
    </main>
  );
}
