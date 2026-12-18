> GiftFlow —— 把心意，做成一份特别的礼物。
>
> 当前版本：V3.0.0-alpha.1
>
> 技术栈：Next.js 15 + React 19 + TypeScript + Framer Motion + Supabase + AI

## 一、项目背景与设计初衷

在日常生活中，生日、毕业、纪念日和节日祝福都是常见的情感表达场景。传统电子贺卡通常以静态图片为主，而网页技术可以进一步结合动画、音乐、个性化编辑和 AI 生成能力，为数字礼物提供更加丰富的交互体验。

基于这一想法，我开发了 GiftFlow，一个面向个性化数字礼物场景的互动电子贺卡创作平台。

项目将贺卡模板、实时编辑、照片上传、主题互动、AI 图片生成和在线分享整合到同一个应用中。

其核心使用流程为：

选择模板 → 编辑祝福 → 定制视觉 → 保存作品 → 生成链接 → 接收者互动体验

除了产品功能，我也希望通过这个项目实践完整的前后端开发、API 集成、数据存储、安全设计、自动化测试及持续集成流程。

## 二、项目效果展示

### 2.1 首页与视觉设计

首页采用暖色调、柔和背景、简洁排版和轻量装饰图形构建产品视觉系统。

通过明确的创作入口与模板展示，引导用户快速进入编辑流程。

【此处插入 home.png】

### 2.2 贺卡模板系统

项目目前提供 24 种主题模板，覆盖生日、爱情、毕业、友情、节日等不同祝福场景。

每个模板拥有独立的主题文案、背景配色、装饰元素与互动类型。

【此处插入 templates.png】

### 2.3 实时贺卡编辑器

编辑功能包括标题修改、祝福文字编辑、收发件人设置、照片上传、背景配色和 AI 背景生成。

用户修改内容时，预览区域同步更新。

【此处插入 editor.png】

### 2.4 移动端适配

通过响应式 CSS 适配桌面端与手机端，并针对移动端提供编辑与预览切换入口。

【此处插入 mobile.png】

## 三、系统总体架构

GiftFlow 采用 Next.js App Router 全栈架构，将页面、交互组件和服务端 API 统一组织在一个工程中。

```text
用户浏览器
    |
    v
Next.js + React 前端
    |
    +-- 模板系统
    +-- 贺卡编辑器
    +-- 实时预览
    +-- 互动动画
    +-- 本地草稿
    |
    v
Next.js 服务端 API
    |
    +-- 数据校验与限流
    +-- AI 图片生成服务
    +-- 贺卡分享接口
    |
    v
Supabase PostgreSQL / Storage（可选配置）
```

这种结构能够减少独立前后端服务之间的部署与维护成本，同时保留模块化扩展能力。

## 四、技术选型

| 技术 | 实际用途 |
| --- | --- |
| Next.js 15 | App Router、页面路由与服务端 API |
| React 19 | 组件开发与编辑状态管理 |
| TypeScript | 数据结构定义与类型检查 |
| Framer Motion | 贺卡揭晓与过渡动画 |
| CSS | 响应式布局与视觉系统 |
| Web Audio API | 轻量合成氛围音 |
| Zod | AI 请求参数校验 |
| Supabase PostgreSQL | 云端分享数据存储 |
| Supabase Storage | 贺卡图片存储 |
| qrcode.react | 二维码生成 |
| Vitest | 自动化测试 |
| GitHub Actions | 持续集成 |

## 五、项目工程目录

```text
giftflow/
├── app/
│   ├── api/
│   │   ├── ai/background/
│   │   └── cards/
│   ├── create/
│   ├── card/
│   ├── my-cards/
│   ├── privacy/
│   └── terms/
├── components/
├── lib/
│   ├── templates.ts
│   ├── palettes.ts
│   ├── card.ts
│   ├── image.ts
│   ├── card-experience.ts
│   └── ai-rate-limit.ts
├── supabase/
├── tests/
├── docs/
├── public/
├── .github/workflows/
├── .env.example
└── package.json
```

其中 app 负责页面与 API，components 负责可复用交互组件，lib 负责模板、数据校验及业务逻辑。

## 六、核心模块实现

### 6.1 模板系统设计

模板采用数据驱动的设计方式。

每个主题通过统一的数据结构描述标题、祝福语、颜色、背景与装饰属性。

以下为模板结构示意：

```typescript
type GreetingTemplate = {
    id: string;
    name: string;
    title: string;
    message: string;
    accent: string;
    background: string;
    textColor: string;
    decoration: string;
};
```

这种方式便于在现有编辑器基础上持续扩展主题。

模板定义集中在：

`lib/templates.ts`

### 6.2 贺卡编辑与实时预览

编辑器基于 React 状态管理，将标题、文字、配色、照片等信息组合成统一的 CardData 对象。

数据变化后，React 重新渲染预览组件。

项目使用 useMemo 组合贺卡状态：

```typescript
const card: CardData = useMemo(() => ({
    id: cardId,
    templateId,
    recipient,
    sender,
    title,
    message,
    background: background.value,
    accent: background.accent,
    textColor: background.text,
    photo,
    backgroundImage,
    createdAt
}), [
    cardId, createdAt, templateId,
    recipient, sender, title, message,
    background, photo, backgroundImage
]);
```

编辑、预览、草稿和分享模块共同使用统一的贺卡数据结构，减少状态转换带来的复杂性。

### 6.3 图片上传与压缩

照片上传主要经过以下流程：

```text
选择本地图片
    ↓
校验文件类型与大小
    ↓
FileReader 读取
    ↓
Canvas 缩放和压缩
    ↓
转换为图像 Data URL
    ↓
更新贺卡预览
```

客户端支持 JPEG、PNG 和 WebP 图片，文件大小上限为 5MB。

上传照片通过 Canvas 压缩，最长边限制为 640px，从而降低本地草稿及分享载荷的体积。

服务器端进一步校验图片数据的实际格式与内容。

### 6.4 AI 背景生成模块

用户输入自然语言描述后，前端调用服务端接口：

```http
POST /api/ai/background
Content-Type: application/json
```

请求示例：

```json
{
    "prompt": "温暖梦幻的生日贺卡背景，包含花朵和柔和的星光"
}
```

完整处理流程：

```text
用户输入描述
    ↓
Next.js API
    ↓
Zod 参数校验
    ↓
请求限流
    ↓
兼容 Images API 的图片服务
    ↓
图片响应格式校验
    ↓
前端压缩与应用背景
```

服务端环境变量配置示例：

```env
IMAGE_GENERATION_API_KEY=
IMAGE_GENERATION_BASE_URL=https://api.openai.com/v1
IMAGE_GENERATION_MODEL=gpt-image-1
IMAGE_GENERATION_ALLOWED_HOSTS=api.openai.com
IMAGE_GENERATION_IMAGE_HOSTS=
```

API Key 仅由服务端读取。

当前 AI 模块包含接口实现、参数校验、图片响应处理和异常反馈；真实图片生成需要配置可用的服务商密钥进行验证。

### 6.5 互动贺卡与动画系统

GiftFlow 将模板 ID 映射到对应的互动类型。

例如：

| 模板 | 互动方式 |
| --- | --- |
| 生日快乐 | 拆开礼物 |
| 生日夜 | 烛光互动 |
| 毕业祝福 | 点亮星星 |
| 浪漫告白 | 信件揭晓 |
| 母亲节 | 花园主题互动 |

动画组件通过状态切换和 Framer Motion 完成信封打开、内容揭晓与体验重播。

星空主题设置了 5 颗可点击星星，用户点亮其中 3 颗后即可看到完整祝福，也可以直接跳过互动。

当前版本采用轻量 CSS 和动效组件实现上述交互。

### 6.6 音乐系统

音乐模块使用 Web Audio API 合成轻柔氛围音。

主要涉及：

- AudioContext 音频上下文
- OscillatorNode 振荡器
- GainNode 音量控制
- 手动播放与关闭

音频由接收者主动点击启动，适配浏览器的音频播放策略。

### 6.7 草稿保存与分享机制

草稿使用浏览器 localStorage 存储，用户可以在我的作品页面继续编辑。

分享支持两种模式。

#### 模式一：自包含链接

将贺卡对象序列化为 JSON，再经过 UTF-8 与 Base64URL 编码，放入 URL Fragment 中。

```text
/card/share#data=...
```

这种模式适合文字型轻量贺卡，能够在无需数据库配置的情况下完成内容传递。

链接编码属于数据传输格式，持有完整链接的人可以查看内容。

#### 模式二：云端分享

配置 Supabase 后，贺卡数据可以通过服务端 API 保存。

```text
贺卡数据
    ↓
服务端校验
    ↓
图片上传至 Storage
    ↓
数据库保存贺卡配置
    ↓
生成随机 UUID
    ↓
返回独立分享地址
```

云端分享支持独立管理凭证，数据库保存其 SHA-256 哈希，创建者可通过原始凭证撤销分享。

### 6.8 二维码生成

项目使用 qrcode.react 根据分享地址生成二维码。

当分享链接过长时，界面切换为复制链接方式，从而避免生成过于密集的二维码。

## 七、API 接口设计

| 请求方法 | 接口 | 功能 |
| --- | --- | --- |
| POST | /api/ai/background | AI 背景生成 |
| POST | /api/cards | 创建云端分享贺卡 |
| GET | /api/cards/[id] | 获取贺卡 |
| DELETE | /api/cards/[id] | 验证管理凭证后撤销分享 |

服务端设置了输入校验、请求体大小限制、错误反馈和基础限流机制。

## 八、安全与隐私设计

作为涉及用户图片与 AI 服务的应用，本项目重点考虑以下安全措施：

1. API Key 通过服务端环境变量管理。
2. .gitignore 排除环境变量、依赖、缓存及备份文件。
3. 图片文件类型、大小和内容校验。
4. AI 服务 HTTPS 地址及主机名白名单。
5. 请求体流式读取和大小限制。
6. 随机 UUID 分享标识。
7. 管理凭证哈希存储。
8. Supabase 数据库行级安全策略。
9. AI 图片请求基础限流。

当前限流使用进程内状态，生产级多实例运营计划引入共享限流与进一步的安全监控。

## 九、自动化测试

项目使用 Vitest 进行单元测试与 API 模拟测试。

| 测试模块 | 测试数量 | 结果 |
| --- | --- | --- |
| 图片校验 | 6 | 通过 |
| AI 请求限流 | 2 | 通过 |
| 贺卡数据 | 10 | 通过 |
| 贺卡 API | 8 | 通过 |
| AI 背景接口 | 10 | 通过 |
| 合计 | 36 | 全部通过 |

除此之外，已执行 TypeScript 检查、ESLint 检查及 Next.js 生产构建。

ESLint 检查结果为 0 个错误、2 个图片性能警告，生产构建成功。

真实 AI 服务、Supabase 云端服务及跨设备交互需要在相应运行环境继续验收。

## 十、GitHub Actions 与持续集成

工程中配置了 GitHub Actions 工作流。

代码提交或创建 Pull Request 后，工作流将执行：

```bash
npm ci
npm test
npm run lint
npm run build
```

通过自动化流程统一验证代码质量与构建状态。

## 十一、本地运行教程

### 11.1 下载源码

```bash
git clone https://github.com/xiaotianlin717-del/giftflow.git
cd giftflow
```

### 11.2 安装依赖

```bash
npm ci
```

### 11.3 启动开发服务

```bash
npm run dev
```

打开本地体验地址：

http://localhost:3000/

### 11.4 执行项目测试

```bash
npm test
npm run lint
npm run build
```

建议使用 Node.js 22，与项目持续集成环境保持一致。

## 十二、开发总结与后续规划

GiftFlow 当前完成了模板系统、编辑器、实时预览、轻量互动、草稿、分享机制及 AI 接口基础建设。

通过本次开发，实践了以下工程方向：

- Next.js 全栈工程架构
- TypeScript 数据模型设计
- React 状态与组件管理
- 图片压缩与数据编码
- AI 服务接口集成
- 前端交互动效
- 云端数据库及存储
- 自动化测试与持续集成

后续计划：

1. 完成真实 AI 图片生成与云端服务验证。
2. 扩展贺卡互动动画组件库。
3. 完善移动端跨浏览器测试。
4. 建设生产级限流与数据治理机制。
5. 完成 Vercel 公网部署与体验入口。

## 十三、项目源码

GitHub：
https://github.com/xiaotianlin717-del/giftflow

当前版本：V3.0.0-alpha.1

欢迎交流 Next.js 全栈开发、AI 应用集成与创意交互设计相关的技术实践。
