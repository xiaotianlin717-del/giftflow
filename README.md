<div align="center">

# 🎁 GiftFlow

### 把心意，做成一份特别的礼物。

AI-Powered Interactive Greeting Card Platform

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Version](https://img.shields.io/badge/Version-3.0.0--alpha.1-orange)
![CI](../../actions/workflows/ci.yml/badge.svg)

基于 Next.js、React 与 AI 图片生成技术的个性化互动电子贺卡平台。

[项目源码](../../) ·
[功能介绍](#已实现功能) ·
[本地启动](#本地启动) ·
[技术架构](docs/ARCHITECTURE.md)

</div>

---

## 项目介绍

GiftFlow 将个性化电子贺卡设计、实时编辑、主题互动动画、
AI 图片生成及二维码分享整合到统一的创作平台。

从选择灵感模板到发送一份专属祝福，让数字礼物拥有更多仪式感。

## 项目展示

### 01 · 首页

![GiftFlow 首页](docs/screenshots/home.png)

### 02 · 24 种主题模板

![主题模板库](docs/screenshots/templates.png)

### 03 · 实时贺卡编辑器

![贺卡编辑器](docs/screenshots/editor.png)

### 04 · 移动端体验

<div align="center">
  <img src="docs/screenshots/mobile.png" width="280" alt="GiftFlow 移动端" />
</div>

## 项目亮点

| 模块 | 功能 |
| --- | --- |
| Creative Templates | 24 种个性化贺卡主题 |
| Live Editor | 实时内容编辑与视觉预览 |
| AI Image Lab | 可配置的 AI 背景生成接口 |
| Interactive Experience | 信封、礼物、星空等主题互动 |
| Audio Experience | 轻柔氛围音与播放控制 |
| Smart Sharing | 独立链接与二维码分享 |
| Cloud Storage | Supabase 云端分享支持 |
| Automated Testing | 单元测试与 GitHub Actions |

当前版本：V3.0.0-alpha.1

在线体验地址将在公网部署完成后更新。

## 技术栈

- Next.js App Router + React + TypeScript
- Framer Motion：分享页揭晓动效
- 独立 CSS：响应式视觉系统
- qrcode.react：分享二维码
- Zod：AI 接口参数校验
- Vercel：部署目标

## 本地启动

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

启动成功后，打开 [本地体验地址](http://localhost:3000/)。该地址仅用于本地开发。

## 已实现功能

- 首页与 24 组贺卡主题
- 标题、祝福、收件人和发送者编辑
- 背景配色与本地照片上传
- 图片客户端压缩
- 实时预览
- 本地草稿保存、重新打开和编辑
- 独立分享页与信封揭晓动画
- 按主题切换的礼物、烛光、星空、花园、相册等收件互动；支持跳过并直接阅读祝福
- 收件体验重播、键盘焦点状态与减少动态效果适配
- 分享二维码；长图片链接自动切换为复制链接
- 云端分享使用独立管理凭证哈希，创建者可在创建浏览器中撤销链接
- 隐私说明与使用条款页面
- 基础安全响应头
- URL Fragment 分享载荷，减少分享内容进入 HTTP 请求日志
- 点击启动的轻柔合成氛围音
- 服务端 AI 图片生成 API（需要配置服务商 API Key）

当前发布轨道：`3.0.0-alpha.1`。专业图层画布、多场景时间轴、账号与云端草稿、真实 AI 文案/完整卡片生成、静态导出及生产发布仍属于未完成或待授权项，不应视作 V3 Final 验收通过。

## 云端分享配置

1. 创建 Supabase 项目。
2. 在 Supabase SQL Editor 执行 [`supabase/schema.sql`](supabase/schema.sql)。
3. 在 `.env.local` 和 Vercel 环境变量中设置 `SUPABASE_URL` 与 `SUPABASE_SERVICE_ROLE_KEY`。
4. 服务端通过随机 UUID 保存和读取公开分享卡片；图片上传到 `giftflow-cards` 公共存储桶。数据库启用 RLS，匿名客户端没有直接读写权限。

`SUPABASE_SERVICE_ROLE_KEY` 仅放在服务端环境变量中，禁止使用 `NEXT_PUBLIC_` 前缀。

## AI 图片生成配置

在 `.env.local` 或 Vercel 环境变量中配置：

```env
IMAGE_GENERATION_API_KEY=your_server_side_key
IMAGE_GENERATION_BASE_URL=https://api.openai.com/v1
IMAGE_GENERATION_MODEL=gpt-image-1
IMAGE_GENERATION_ALLOWED_HOSTS=api.openai.com
# Optional. Exact HTTPS hostnames only; leave empty for Base64-only responses.
IMAGE_GENERATION_IMAGE_HOSTS=
```

密钥只在服务端读取。`IMAGE_GENERATION_BASE_URL` 必须使用 HTTPS，且主机名必须精确列在 `IMAGE_GENERATION_ALLOWED_HOSTS` 中；默认只允许 `api.openai.com`。接口使用 Images API 兼容请求格式，校验 Base64 图片格式及内容。仅当服务商返回图片 URL 且运营方配置了 `IMAGE_GENERATION_IMAGE_HOSTS` 精确主机名白名单时，才会下载该 URL；下载不跟随重定向，并限制 MIME 类型和图片大小。

AI 图片生成当前限制为每个匿名请求来源 10 分钟最多 4 次、UTC 每日最多 12 次。轻量实现使用进程内存储，部署多实例或公开运营前应接入实现相同限流接口的共享 Redis/Upstash 存储，并确认可信代理正确设置客户端 IP。当前没有提供 Upstash 连接或跨实例额度一致性。

## 当前版本边界

- 草稿保存在当前浏览器的 localStorage。
- 分享内容编码在 URL Fragment 中；持有完整链接的人可以查看贺卡。
- 图片随分享载荷传递，较长的图片链接使用复制方式分享，二维码仅对较短链接展示。
- AI 图片生成依赖用户自行配置的服务商密钥。
- 云端分享已支持 Supabase PostgreSQL 与 Storage；用户草稿仍保存在当前浏览器。账号体系和独立对象存储列入下一阶段。
- AI 接口当前使用运行实例级限流；正式公开运营前需要接入共享限流服务和滥用监控。

## 安全说明

请先阅读 [docs/SECURITY.md](docs/SECURITY.md)。云端分享的管理凭证仅以 SHA-256 哈希写入数据库，原始凭证仅返回创建者浏览器；请保留创建时的浏览器站点数据，以便撤销分享。公开运营前仍需接入跨实例共享限流、CSP、自动化安全检查和数据保留策略。

## 质量检查

```bash
npm run lint
npm run test
npm run build
```

浏览器端验收清单见 [docs/TEST_PLAN.md](docs/TEST_PLAN.md)。

GitHub CI 配置见 [`.github/workflows/ci.yml`](.github/workflows/ci.yml)。GitHub/CSDN 发布仍需项目所有者授权、目标仓库及开源许可决定，步骤见 [`docs/publishing.md`](docs/publishing.md)。

## 目录结构

```text
app/                 页面、路由与服务端 API
components/          可复用交互组件
lib/                 卡片数据、模板和配色
public/               静态资源
docs/                 产品、架构、安全与测试文档
tests/                自动化测试
```

## 法律与公开运营提示

项目内的隐私说明和使用条款是当前 MVP 的信息披露基线，正式商业运营前应根据实际部署主体、服务商、数据流向和目标地区完成法律审核。面向中国大陆用户运营时，应另行评估个人信息保护、跨境数据传输、网站备案/许可、生成式人工智能服务及 AI 生成内容标识等适用要求。当前版本不提供账号体系，建议避免收集敏感个人信息。
