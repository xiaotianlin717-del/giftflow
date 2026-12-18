# Changelog

## V0.3 工程质量加固 - 2026-12-17

### Security and reliability
- 对 AI 图片请求实施流式大小限制、严格参数校验、HTTPS 主机白名单、超时控制和结构化错误响应。
- 校验服务商 Base64/URL 图片响应、MIME、格式签名、文件结构及大小；URL 响应须使用独立精确主机白名单且禁止重定向。
- 增加匿名来源的进程内 10 分钟频率限制与 UTC 每日生成额度，并提供可替换的限流存储接口和无提示词/密钥的结构化调用统计。
- 统一 JPEG、PNG、WebP Data URL 校验与大小边界；云端对象按实际 MIME 与扩展名存储。
- 为 Supabase 图片上传增加幂等 upsert、瞬时错误重试，并在数据库写入失败时清理对象和记录清理失败。

### Tests
- 增加图片格式/损坏内容/大小、AI API 请求与错误分类、限流窗口/每日额度、Storage 上传重试/数据库失败/清理失败测试。

## [3.0.0-alpha.1] - 2026-12-17

### Added
- 将模板库扩展到 24 个原创主题，并为收件人体验增加 10 种固定、可验证的主题互动类别。
- 重构独立分享页：加入主题信封、CSS 插画构图、分阶段祝福揭晓、跳过互动、星星点击、氛围音控制与重播。
- 增加共享接收页的响应式样式、键盘焦点状态及减少动态效果适配。
- 新增原创资产授权登记文档。

### Notes
- 这是 V3 alpha 的一个可运行增量，不代表总提示词所列专业编辑器、账号、全部 AI 功能、云端配置或生产发布已完成。

## [0.2.1] - 2026-12-17

### Fixed
- 固定与当前 Framer Motion 版本兼容的 `motion-dom`，避免干净安装后的生产构建失败。
- 修正 Next.js ESLint 9 flat config 加载方式和编辑器背景类型定义。

### Docs
- 更新 MVP 需求、当前架构和验收清单，明确云端分享与 AI 生成的配置边界。

## 0.1.0 - 2026-12-16
- 初始化 GiftFlow Next.js 工程。
- 完成品牌首页、主题模板展示和三步制作说明。
- 完成贺卡编辑器、实时预览、图片上传和背景配色。
- 完成本地草稿、我的作品、分享链接、二维码与独立分享页。
- 增加项目 README 与环境变量示例。

## [0.1.1] - 2026-12-16

### Added
- Expanded the template catalogue with Christmas, New Year, family, apology, minimal, and anime themes.
- Added a server-side image-generation endpoint with input validation, server-only credentials, timeout handling, and basic request throttling.
- Added a click-to-start synthesized ambient audio control to shared cards.
- Added a security note covering current MVP safeguards and production hardening.

### Changed
- Shared card payloads now live in the URL fragment rather than the query string.
- Added strict shared-card payload validation and allow-listed backgrounds/colors.
- Compressed uploaded photos before storing them in browser drafts or share links.
- Saved cards now reopen the exact draft for editing.
- Added a QR-code size guard for long image-bearing share links.


## V0.2.0 — 快速交付与安全补强

- 新增隐私说明与使用条款页面。
- 新增云端分享撤销能力：创建者凭证随机生成，数据库仅保存 SHA-256 哈希。
- 新增基础安全响应头。
- 优化移动端编辑/预览切换。
- 增补数据校验测试与安全验收清单。
