# GiftFlow 架构说明

## 当前 MVP

```text
Browser
  ├─ Next.js pages: home / create / my-cards / share
  ├─ Editor client state
  │    ├─ Template and palette catalogues
  │    ├─ Browser-side image resize/re-encode
  │    └─ localStorage drafts
  ├─ Fragment share links: encoded card payload, no server lookup
  └─ Optional cloud shares
       └─ Next.js API routes -> Supabase REST API + Storage

SharedCardView
  ├─ CardInteraction mapping (template ID -> safe interaction type)
  ├─ Theme-specific CSS artwork
  ├─ Keyboard-accessible interaction controls + skip-to-content
  └─ Shared card content renderer

AI editor action -> Next.js API route -> configured image-generation provider
```

## 技术选型

- Next.js App Router 与 React/TypeScript：页面和小型服务端 API 共用一个部署单元。
- CSS Modules 不需要引入额外 UI 框架；当前视觉系统采用项目内的响应式 CSS。
- Framer Motion：仅用于分享页揭晓动画。
- `lib/card-experience.ts` 将已知模板 ID 映射为固定交互类型；交互行为不是用户提供的 HTML/CSS/脚本。
- Zod：验证 AI 请求参数；贺卡数据由共享运行时校验器验证。
- Supabase REST/Storage：可选的云端分享持久化；未配置时保留 URL 片段分享。
- Vitest、ESLint、Next.js production build：现有自动化质量检查。

## 数据路径与边界

- 草稿仅保存在当前浏览器的 localStorage。
- 自包含分享载荷编码在 URL fragment 中；浏览器不会把 fragment 发送到 HTTP 服务端。链接持有者可查看内容，网站无法撤销这种链接。
- Supabase 分享使用随机 UUID；管理 token 只在创建时返回，数据库仅保存其 SHA-256 哈希。所有 Supabase 特权操作由服务端路由完成。
- 用户图片在浏览器解码、缩小并重编码为 JPEG；服务端共享校验器同时支持有大小上限的 JPEG、PNG、WebP Data URL，Storage 对象扩展名和 MIME 与内容一致。
- AI Key 仅从服务端环境变量读取；生成 API 限制请求体大小、Prompt 长度和上游时长，并要求图片服务使用 HTTPS 且命中精确主机白名单。
- AI 图片响应校验 Base64、MIME、文件结构与大小；服务商 URL 响应须配置单独的精确主机白名单，下载不跟随重定向。
- AI 生成限制为每个匿名来源每 10 分钟 4 次、UTC 每日 12 次。当前使用可替换的进程内限流存储接口；多实例部署时不共享计数，不足以作为公开服务的最终防滥用措施。

## 目标部署形态

```text
Browser -> Vercel / Next.js
            ├─ Supabase PostgreSQL (optional shared-card metadata)
            ├─ Supabase Storage (optional explicitly shared images)
            └─ Image provider (optional server-side API key)
```

没有 Supabase 环境变量时，自包含分享仍可使用；没有 AI Key 时，AI API 返回配置提示。生产部署前需配置真实服务并单独验证云端分享和 AI 生成。

## 后续扩展

- 为限流存储接口接入共享 Redis/Upstash 实现，并配置可信客户端 IP 来源与滥用监控。
- 评估账号体系与草稿云同步后再引入用户数据访问策略。
- 为上传和分享增加生命周期清理、配额和运维告警。
- 根据实际媒体与动效需求再选择音乐存储、倒计时或按需加载的 3D 组件。
- 将当前互动收件页抽象进一步扩展到带版本迁移的 CardDocument、多场景编辑和静态导出。
