# 官网 Demo 工厂 MVP 开发规格

本文档用于指导一个新项目的开发：把当前已经标准化的轻量官网 Demo 制作流程，升级成一套可持续复用的本地生产工具。

目标形态是：

```txt
本地 CLI 生产工具
  + 固定 Next.js 模板仓库
  + 标准店铺输入协议
  + 图片处理流水线
  + Codex CLI 自动微调
  + 构建与视觉 QA
  + 后续可扩展 Web UI
```

这个工具的核心价值不是让 AI 每次从零生成网站，而是用固定模板和固定流程快速生成稳定的基础项目，再让 Codex CLI 做少量有边界的个性化微调。

## 1. 产品定位

### 1.1 我们要解决什么问题

当前已经可以根据一家店铺的图片和基础信息，手工制作一个轻量官网 Demo。接下来需要把这套流程产品化，让下一次面对新的商户时，只需要准备资料包，就可以快速生成独立的官网 Demo 项目。

最终希望实现：

```txt
输入：新店铺资料 + 图片
输出：一个可运行、可预览、可独立部署的 Next.js 官网 Demo
```

### 1.2 推荐先做什么形态

第一阶段推荐做成：

```txt
本地 CLI 工具 + 模板项目 + Codex CLI 自动微调
```

不建议第一阶段直接做 SaaS 或复杂后台。原因：

- 当前最需要验证的是生产流程，不是账号系统、权限系统和多租户后台。
- 本地 CLI 更容易调试文件、图片、模板和 Codex 自动化。
- CLI 稳定之后，可以把同一套能力包进 Web UI。
- 每个生成出来的商户 Demo 都可以是一个独立项目，天然适合后续部署和交付。

### 1.3 工具应该如何被使用

理想使用方式：

```bash
storefront-demo create ./inputs/new-salon
```

输入目录：

```txt
inputs/new-salon/
  brief.yaml
  images/
    hero.jpg
    interior.jpg
    detail-1.jpg
    detail-2.jpg
    detail-3.jpg
    logo.png
```

输出目录：

```txt
outputs/new-salon-demo/
  app/
  public/
  package.json
  next.config.ts
  ...
```

然后可以单独运行：

```bash
cd outputs/new-salon-demo
pnpm install
pnpm dev
pnpm build
```

## 2. 总体架构

### 2.1 核心原则

这个工具要遵循一个很重要的比例：

```txt
80% 程序确定生成
20% Codex CLI 小范围微调
```

程序负责稳定、重复、可验证的部分：

- 校验输入资料。
- 复制固定模板。
- 创建独立项目。
- 处理图片。
- 生成标准数据文件。
- 写入 metadata。
- 运行构建和检查。
- 组织 Codex CLI 的 prompt 和执行环境。

Codex CLI 负责需要审美、语言和代码判断的部分：

- 润色首页短文案。
- 判断 CTA 表达是否自然。
- 微调强调色。
- 微调 Hero 图片裁剪焦点。
- 检查是否残留旧店铺文案。
- 根据构建错误修复代码。
- 根据截图反馈修复移动端遮挡、图片裁剪和文字溢出。

不应该让 Codex CLI 每次从空白项目开始设计和写代码。那样结果不稳定，也不适合批量交付。

### 2.2 生成流程总览

```txt
用户准备资料包
      ↓
CLI 读取 inputDir
      ↓
校验 brief.yaml 和 images/
      ↓
生成项目 slug 和输出目录
      ↓
复制 templates/salon-next 到 outputs/xxx-demo
      ↓
图片处理：重命名、压缩、转 webp、复制到 public/
      ↓
生成 app/data/siteData.ts
      ↓
生成或更新 app/layout.tsx metadata
      ↓
调用 Codex CLI 做小范围微调
      ↓
运行 pnpm build / lint
      ↓
可选：启动本地预览并用 Playwright 截图
      ↓
必要时再次调用 Codex CLI 修复
      ↓
输出可运行项目、日志和 QA 报告
```

### 2.3 每个商户项目必须独立

每次生成都输出一个独立项目：

```txt
outputs/
  the-stylist-demo/
  luna-hair-demo/
  rose-beauty-demo/
  city-barber-demo/
```

每个目录都应该是完整 Next.js 项目，可以独立：

- 安装依赖。
- 本地运行。
- 构建检查。
- Git 初始化。
- 部署到 Vercel。
- 交给客户预览。

不要把多个商户混在同一个 Next.js 项目里。MVP 阶段以“一个输出目录 = 一个商户 Demo 项目”为准。

## 3. 推荐技术栈

### 3.1 工具层

```txt
语言：Node.js + TypeScript
包管理：pnpm workspace
CLI 框架：commander 或 cac
输入校验：zod
YAML 解析：yaml
图片处理：sharp
文件操作：fs-extra
命令执行：execa
日志输出：consola 或 ora
路径处理：node:path
```

推荐理由：

- 当前模板项目已经是 Next.js、React、Tailwind，使用 Node.js/TypeScript 能保持同一技术栈。
- `sharp` 适合做本地图片压缩、裁剪和格式转换。
- `zod` 适合把 `brief.yaml` 变成强校验的标准输入协议。
- `execa` 适合封装 `pnpm build`、`codex exec`、`vercel` 等子进程。

### 3.2 模板层

```txt
Next.js App Router
React
Tailwind CSS
TypeScript
next/image
```

模板项目只负责渲染，不负责业务生成逻辑。商户差异尽量集中在：

```txt
app/data/siteData.ts
public/
app/layout.tsx metadata
app/globals.css 中少量 CSS 变量
```

### 3.3 AI 自动微调层

使用本机 Codex CLI：

```bash
codex exec --cd ./outputs/new-salon-demo --sandbox workspace-write "..."
```

本机 `codex exec --help` 已确认可用关键参数：

```txt
--cd <DIR>                   指定 Codex 的工作目录
--sandbox workspace-write     允许在工作区内写文件
--image <FILE>                给 Codex 附加图片
--json                        以 JSONL 输出事件，便于工具读取
--output-last-message <FILE>  把 Codex 最后一条消息写到文件
--skip-git-repo-check         允许在非 Git 仓库运行
--ephemeral                   不持久化 session 文件
```

MVP 中建议先使用：

```bash
codex exec \
  --cd ./outputs/new-salon-demo \
  --sandbox workspace-write \
  --skip-git-repo-check \
  --output-last-message ./generation/codex-last-message.md \
  "根据 prompts/generate-demo.md 的要求微调当前项目。"
```

如果 prompt 很长，建议让 `runCodex.ts` 通过 stdin 传入：

```bash
codex exec --cd ./outputs/new-salon-demo --sandbox workspace-write -
```

## 4. 新项目目录结构

建议新建独立项目：

```txt
storefront-demo-factory/
  package.json
  pnpm-workspace.yaml
  tsconfig.base.json
  README.md

  templates/
    salon-next/

  packages/
    cli/
    core/

  prompts/
    generate-demo.md
    review-demo.md
    fix-visual-issues.md

  inputs/
    the-stylist/

  outputs/

  docs/
    官网Demo工厂MVP开发规格.md
    brief-schema.md
    template-guide.md
```

### 4.1 `templates/`

放固定官网模板。

第一阶段只需要一个模板：

```txt
templates/salon-next/
```

它应该是一个可独立运行的 Next.js 项目骨架：

```txt
templates/salon-next/
  app/
    components/
      Header.tsx
      Hero.tsx
      Intro.tsx
      ServiceMenu.tsx
      VisitFeature.tsx
      StoryTiles.tsx
      Footer.tsx
    data/
      siteData.ts
    globals.css
    layout.tsx
    page.tsx
  public/
    placeholder-hero.webp
    placeholder-feature.webp
    placeholder-story-1.webp
    placeholder-story-2.webp
    placeholder-story-3.webp
    logo.png
  package.json
  next.config.ts
  tsconfig.json
  postcss.config.mjs
  eslint.config.mjs
  AGENTS.md
```

模板要求：

- 不写死某一家店铺的名称、地址和链接。
- 页面从 `app/data/siteData.ts` 读取数据。
- 组件尽量通用，只接收数据。
- 外链逻辑统一支持 `target="_blank"` 和 `rel="noreferrer"`。
- 图片路径全部来自 `siteData.ts`。
- Hero 裁剪、强调色、CTA 文案等都通过数据或 CSS 变量控制。

### 4.2 `packages/cli/`

命令行入口。只负责解析命令和调用 `core`。

推荐结构：

```txt
packages/cli/
  package.json
  tsconfig.json
  src/
    index.ts
    commands/
      create.ts
      review.ts
      deploy.ts
      doctor.ts
```

命令建议：

```bash
storefront-demo create ./inputs/the-stylist
storefront-demo review ./outputs/the-stylist-demo
storefront-demo deploy ./outputs/the-stylist-demo
storefront-demo doctor
```

`create` 的职责：

- 接收输入目录。
- 接收可选输出目录。
- 接收是否跳过 Codex 的参数。
- 调用 `core` 完整生成项目。

建议参数：

```bash
storefront-demo create ./inputs/the-stylist
storefront-demo create ./inputs/the-stylist --output ./outputs/the-stylist-demo
storefront-demo create ./inputs/the-stylist --template salon-next
storefront-demo create ./inputs/the-stylist --skip-codex
storefront-demo create ./inputs/the-stylist --skip-build
storefront-demo create ./inputs/the-stylist --force
```

### 4.3 `packages/core/`

核心业务逻辑。CLI、未来 Web UI、未来任务队列都应该复用这里。

推荐结构：

```txt
packages/core/
  package.json
  tsconfig.json
  src/
    types.ts
    schema.ts
    readBrief.ts
    slug.ts
    projectGenerator.ts
    imagePipeline.ts
    siteDataGenerator.ts
    metadataGenerator.ts
    promptBuilder.ts
    runCodex.ts
    qa.ts
    report.ts
```

文件职责：

| 文件 | 职责 |
|---|---|
| `types.ts` | 定义共享 TypeScript 类型 |
| `schema.ts` | 使用 zod 校验 brief 输入 |
| `readBrief.ts` | 读取并解析 `brief.yaml` |
| `slug.ts` | 根据店铺名生成安全目录名 |
| `projectGenerator.ts` | 复制模板到输出目录 |
| `imagePipeline.ts` | 图片压缩、转 webp、复制到 public |
| `siteDataGenerator.ts` | 根据 brief 和图片结果生成 `siteData.ts` |
| `metadataGenerator.ts` | 生成页面 title、description、open graph 基础信息 |
| `promptBuilder.ts` | 组合 Codex CLI prompt |
| `runCodex.ts` | 调用 `codex exec` |
| `qa.ts` | 运行 build、lint、截图检查 |
| `report.ts` | 输出生成报告和 QA 报告 |

### 4.4 `prompts/`

放固定 AI 指令模板，不要把长 prompt 写死在 TypeScript 代码里。

推荐文件：

```txt
prompts/
  generate-demo.md
  review-demo.md
  fix-visual-issues.md
```

`generate-demo.md` 用于首次微调：

```txt
你正在基于固定 Next.js 官网模板生成一个本地商户首页 Demo。

目标：
- 保持页面结构稳定。
- 只做小范围个性化微调。
- 不重构整站。
- 不新增复杂依赖。

允许修改：
- app/data/siteData.ts
- app/layout.tsx
- app/globals.css 中的少量 CSS 变量
- 必要时微调组件中的 className

不允许修改：
- 页面区块顺序
- 项目技术栈
- package.json 中的依赖，除非构建必须
- 与当前店铺无关的通用模板结构

完成后：
- 运行 pnpm build。
- 修复构建错误。
- 检查是否残留旧店铺名称、旧图片路径、旧地图链接。
```

`review-demo.md` 用于审查：

```txt
请审查当前官网 Demo 是否符合标准生产流程。

重点检查：
- 店铺名称、城市、服务、CTA 是否和 brief 一致。
- 是否残留旧项目文案。
- 图片路径是否存在。
- 外部链接是否正确。
- 移动端是否可能有文字溢出或遮挡。
- 是否有未确认的电话、营业时间或夸张承诺。
```

`fix-visual-issues.md` 用于根据截图修复：

```txt
请根据截图和 QA 说明修复当前页面的视觉问题。

优先修复：
- Hero 主体裁剪不当。
- CTA 遮挡关键人物、招牌或服务画面。
- 移动端文字溢出。
- 卡片标题压住图片主体。
- 按钮对比度不足。

保持：
- 页面结构不变。
- 组件职责不变。
- 不新增大型依赖。
```

### 4.5 `inputs/`

放测试输入资料包。MVP 阶段它也可以模拟“上传后的文件目录”。

示例：

```txt
inputs/the-stylist/
  brief.yaml
  images/
    hero.jpg
    interior.jpg
    detail-1.jpg
    detail-2.jpg
    detail-3.jpg
    logo.png
```

后续 Web UI 上传后，也应该在服务器上生成同样结构的临时 input 目录，再复用 CLI/core 逻辑。

### 4.6 `outputs/`

放生成出来的项目。

示例：

```txt
outputs/the-stylist-demo/
  app/
  public/
  package.json
  generation/
    brief.normalized.json
    image-manifest.json
    codex-last-message.md
    qa-report.md
```

`generation/` 用于记录生成过程，不直接参与页面渲染。

建议保存：

- 标准化后的 brief。
- 图片处理结果。
- Codex 最后输出。
- build 结果。
- QA 截图路径。
- 生成时间。

## 5. 标准输入协议 `brief.yaml`

`brief.yaml` 是整个工具最重要的输入协议。

### 5.1 MVP 必填版本

```yaml
business:
  name: "The Stylist"
  type: "Hair salon"
  cityLabel: "Chester salon"
  primaryAction: "Book Now"
  mapsUrl: "https://www.google.com/maps/place/..."
  bookingUrl: ""
  phone: ""
  email: ""
  address: ""
  openingHours: ""

services:
  - Hair
  - Colour
  - Treatments
  - Styling
  - Consultation

copy:
  intro: "A calm Chester salon for cut, colour, styling, and consultation-led appointments."
  visitNote: "Open the verified listing for directions, reviews, and live place details."

images:
  logo: "images/logo.png"
  hero: "images/hero.jpg"
  feature: "images/interior.jpg"
  stories:
    - title: "Client Moments"
      file: "images/detail-1.jpg"
    - title: "Find The Salon"
      file: "images/detail-2.jpg"
    - title: "Salon Details"
      file: "images/detail-3.jpg"

style:
  accentColor: ""
  mood: "calm"
  heroObjectPosition: "center 42%"
```

### 5.2 校验规则

MVP 阶段建议规则：

| 字段 | 规则 |
|---|---|
| `business.name` | 必填 |
| `business.type` | 必填 |
| `business.cityLabel` | 必填 |
| `business.primaryAction` | 必填 |
| `business.mapsUrl` | 必填，必须是 URL |
| `business.bookingUrl` | 可选，存在时必须是 URL |
| `services` | 至少 3 个，最多 8 个 |
| `copy.intro` | 可选；没有时由程序生成基础句子，Codex 再润色 |
| `images.hero` | 必填，文件必须存在 |
| `images.feature` | 必填，文件必须存在 |
| `images.stories` | 建议 3 个，至少 1 个 |
| `images.logo` | 可选；缺失时使用文字 Logo 或默认占位 |

### 5.3 标准化输出

读取 `brief.yaml` 后，工具应生成标准化 JSON：

```txt
outputs/new-salon-demo/generation/brief.normalized.json
```

标准化内容包括：

- 处理后的 slug。
- 主 CTA 链接：优先 `bookingUrl`，没有则使用 `mapsUrl`。
- 空字段处理结果。
- 图片路径解析结果。
- 默认文案补全结果。

## 6. 图片处理流水线

### 6.1 目标

让不同来源、不同命名、不同尺寸的图片，都变成模板可直接使用的标准资源。

### 6.2 处理步骤

```txt
读取 brief.yaml 中的图片路径
      ↓
确认文件存在
      ↓
识别图片类型和尺寸
      ↓
复制原图到 public/raw/
      ↓
生成 webp 版本
      ↓
按角色统一命名
      ↓
生成 image-manifest.json
      ↓
把处理后的路径写入 siteData.ts
```

### 6.3 输出命名

```txt
public/
  store-hero.webp
  store-interior.webp
  store-client-moment.webp
  store-location.webp
  store-detail.webp
  logo.png
  raw/
    hero-original.jpg
    interior-original.jpg
    detail-1-original.jpg
```

### 6.4 推荐尺寸

| 用途 | 输出宽度 | 格式 |
|---|---:|---|
| Hero | 2000px | webp |
| Feature | 1600px | webp |
| Story | 1200px | webp |
| Logo | 512px | png/webp |

### 6.5 `image-manifest.json`

示例：

```json
{
  "hero": {
    "source": "images/hero.jpg",
    "output": "/store-hero.webp",
    "width": 2000,
    "format": "webp"
  },
  "feature": {
    "source": "images/interior.jpg",
    "output": "/store-interior.webp",
    "width": 1600,
    "format": "webp"
  }
}
```

## 7. 模板项目设计

### 7.1 页面固定区块

模板首页固定为：

```txt
Header
Hero
Intro
Services/Menu
Visit/Contact
Stories/Gallery
Footer
```

除非未来新增模板类型，否则 MVP 不允许 Codex 改变这个顺序。

### 7.2 `siteData.ts` 设计

模板应读取：

```txt
app/data/siteData.ts
```

推荐数据结构：

```ts
export const siteData = {
  business: {
    name: "Store Name",
    type: "Hair salon",
    cityLabel: "Chester salon",
    intro:
      "A calm Chester salon for cut, colour, styling, and consultation-led appointments.",
    mapsUrl: "https://www.google.com/maps/place/...",
    bookingUrl: "",
    primaryCtaLabel: "Book Now",
    secondaryCtaLabel: "Open Maps",
  },
  assets: {
    logo: "/logo.png",
    hero: {
      src: "/store-hero.webp",
      alt: "Store interior and team",
      objectPosition: "center 42%",
    },
    featureImage: {
      src: "/store-interior.webp",
      alt: "Store interior with service stations",
    },
  },
  style: {
    accentColor: "#9d1238",
    heroCtaBackground:
      "linear-gradient(90deg, #9d1238 0%, #b0174a 50%, #83112d 100%)",
  },
  services: ["Hair", "Colour", "Treatments", "Styling", "Consultation"],
  visitCopy: [
    "Tap below to open the verified listing for address, navigation, reviews, and live place details.",
    "For the latest phone number and opening hours, use the verified listing.",
  ],
  storyTiles: [
    {
      title: "Client Moments",
      image: "/store-client-moment.webp",
      href: "https://...",
    },
    {
      title: "Find The Salon",
      image: "/store-location.webp",
      href: "https://...",
    },
    {
      title: "Salon Details",
      image: "/store-detail.webp",
      href: "#space",
    },
  ],
  footerLinks: [
    { label: "Services", href: "#services" },
    { label: "Visit", href: "#space" },
    { label: "Photo stories", href: "#stories" },
    { label: "Open Google Maps", href: "https://..." },
  ],
} as const;
```

### 7.3 模板中的可变点

允许变化：

- 店铺名称。
- 城市/区域。
- 服务列表。
- Intro 文案。
- CTA 文案和链接。
- Google Maps / booking / social 链接。
- 图片路径。
- 图片 alt。
- Hero 裁剪焦点。
- 强调色。
- metadata。

不建议变化：

- 页面结构。
- 组件拆分。
- 主技术栈。
- 整体布局模式。
- 大量新增依赖。

## 8. Codex CLI 自动微调流程

### 8.1 为什么要接入 Codex CLI

程序可以稳定生成基础框架，但有些工作更适合 Codex：

- 把资料变成更自然的英文官网短文案。
- 判断页面是否有旧店铺残留。
- 根据图片和品牌信息微调色彩。
- 修复构建错误。
- 根据 QA 截图调整响应式细节。

### 8.2 调用时机

建议分三次，而不是一次大 prompt 全做完：

```txt
第一次：生成后微调
第二次：build 或 lint 失败后修复
第三次：视觉截图 QA 后修复
```

MVP 可以先只做第一次：

```txt
复制模板 + 生成 siteData.ts + 图片处理
      ↓
codex exec 做小范围微调
      ↓
pnpm build
```

### 8.3 `runCodex.ts` 设计

职责：

- 接收项目目录。
- 接收 prompt 文件路径。
- 注入 brief、siteData、image manifest、QA 结果。
- 调用 `codex exec`。
- 保存 Codex 最后输出。
- 失败时返回明确错误。

伪代码：

```ts
export async function runCodex(options: {
  projectDir: string;
  prompt: string;
  images?: string[];
  outputLastMessagePath: string;
}) {
  await execa(
    "codex",
    [
      "exec",
      "--cd",
      options.projectDir,
      "--sandbox",
      "workspace-write",
      "--skip-git-repo-check",
      "--output-last-message",
      options.outputLastMessagePath,
      "-",
    ],
    {
      input: options.prompt,
      stdio: ["pipe", "inherit", "inherit"],
    },
  );
}
```

如果需要让 Codex 直接查看图片，可追加：

```txt
--image /absolute/path/to/hero.jpg
--image /absolute/path/to/interior.jpg
```

### 8.4 Prompt 组成

`promptBuilder.ts` 应把以下内容组合起来：

```txt
1. 固定角色和边界说明
2. 当前任务目标
3. brief.normalized.json
4. image-manifest.json
5. 允许修改的文件
6. 禁止修改的内容
7. 完成后的检查动作
```

示例结构：

```txt
你正在为一个固定 Next.js 官网模板做商户个性化微调。

项目目录：
outputs/luna-hair-demo

输入资料：
<brief>
...
</brief>

图片清单：
<image-manifest>
...
</image-manifest>

只允许重点修改：
- app/data/siteData.ts
- app/layout.tsx
- app/globals.css 中的 CSS 变量
- 必要时少量修改组件 className

请完成：
- 检查文案是否自然。
- 检查 CTA 是否符合 primaryAction。
- 检查是否残留模板默认内容。
- 如果 brief 中未提供电话或营业时间，不要编造。
- 运行 pnpm build 并修复错误。
```

### 8.5 安全边界

Codex CLI 不应该做：

- 删除输出项目目录。
- 修改 `inputs/` 原始资料。
- 修改 `templates/` 模板源文件，除非是专门的模板升级命令。
- 执行部署。
- 自行安装大型依赖。
- 更换技术栈。
- 编造未经确认的商户电话、营业时间、价格、评价。

## 9. 构建与 QA

### 9.1 MVP 必做检查

生成后至少运行：

```bash
pnpm build
```

可选运行：

```bash
pnpm lint
```

### 9.2 静态检查

工具可以直接检查：

- `app/data/siteData.ts` 是否存在。
- `public/store-hero.webp` 是否存在。
- `business.name` 是否不为空。
- `mapsUrl` 是否是 URL。
- `storyTiles` 图片是否存在。
- 页面里是否仍包含上一家店铺名。
- 外链是否包含 `target="_blank"` 和 `rel="noreferrer"`。

### 9.3 视觉检查

第二阶段加入 Playwright：

```txt
启动 pnpm dev
      ↓
打开 localhost
      ↓
截图 desktop 1440x1200
      ↓
截图 mobile 390x1200
      ↓
保存到 generation/screenshots/
      ↓
可选：把截图交给 Codex CLI 修复视觉问题
```

输出示例：

```txt
generation/
  screenshots/
    desktop.png
    mobile.png
  qa-report.md
```

### 9.4 QA 报告格式

```md
# QA Report

## Build

- Status: passed
- Command: pnpm build

## Content

- Store name: passed
- Services: passed
- Maps URL: passed
- Old copy residue: passed

## Images

- Hero image: passed
- Feature image: passed
- Story images: passed

## Visual

- Desktop screenshot: generation/screenshots/desktop.png
- Mobile screenshot: generation/screenshots/mobile.png
- Notes: No obvious overlap found.
```

## 10. CLI MVP 开发路线

### 10.1 Milestone 1：项目脚手架

目标：

- 创建 `storefront-demo-factory/`。
- 配置 pnpm workspace。
- 创建 `packages/cli` 和 `packages/core`。
- CLI 可以输出版本号和帮助信息。

验收：

```bash
pnpm install
pnpm build
pnpm storefront-demo --help
```

### 10.2 Milestone 2：读取和校验输入

目标：

- 读取 `brief.yaml`。
- 使用 zod 校验。
- 输出标准化 JSON。

验收：

```bash
storefront-demo create ./inputs/the-stylist --dry-run
```

应该生成或打印：

```txt
brief valid
project slug: the-stylist
output dir: outputs/the-stylist-demo
```

### 10.3 Milestone 3：复制模板生成项目

目标：

- 从 `templates/salon-next` 复制到 `outputs/xxx-demo`。
- 支持 `--force` 覆盖。
- 默认不覆盖已有项目。

验收：

```bash
storefront-demo create ./inputs/the-stylist --skip-codex --skip-build
```

输出目录应该是完整 Next.js 项目。

### 10.4 Milestone 4：图片处理

目标：

- 将输入图片转成标准资源。
- 生成 `image-manifest.json`。
- 写入 `public/`。

验收：

```txt
outputs/the-stylist-demo/public/store-hero.webp
outputs/the-stylist-demo/public/store-interior.webp
outputs/the-stylist-demo/generation/image-manifest.json
```

### 10.5 Milestone 5：生成 `siteData.ts`

目标：

- 根据 brief 和图片 manifest 生成 `app/data/siteData.ts`。
- 模板页面可以直接渲染这份数据。

验收：

```bash
cd outputs/the-stylist-demo
pnpm install
pnpm build
```

即使不调用 Codex，也应该能 build 通过。

### 10.6 Milestone 6：接入 Codex CLI

目标：

- `runCodex.ts` 可调用 `codex exec`。
- Codex 只做小范围微调。
- 保存最后输出。

验收：

```bash
storefront-demo create ./inputs/the-stylist
```

生成：

```txt
outputs/the-stylist-demo/generation/codex-last-message.md
```

### 10.7 Milestone 7：构建和 QA 报告

目标：

- 运行 `pnpm build`。
- 生成 `qa-report.md`。
- 如果 build 失败，提示可运行 `review` 或自动触发 Codex 修复。

验收：

```txt
outputs/the-stylist-demo/generation/qa-report.md
```

## 11. 后续 Web UI 方向

CLI 稳定后，再做 Web UI。Web UI 不是替代 CLI，而是调用同一套 `packages/core` 能力。

### 11.1 Web UI 的目标

让非技术用户也能完成：

```txt
填写店铺信息
上传图片
点击生成
查看进度
预览 Demo
下载项目或部署预览
```

### 11.2 推荐架构

```txt
Web UI：Next.js
API：Next.js Route Handlers 或独立 Node API
任务队列：BullMQ + Redis
数据库：Postgres / Supabase
文件存储：本地存储起步，后续 S3 / Cloudflare R2
后台执行器：Node worker
预览部署：Vercel CLI 或 Vercel API
```

### 11.3 Web UI 页面

第一版需要：

```txt
/projects
  项目列表

/projects/new
  新建商户 Demo
  填写店铺信息
  上传图片

/projects/:id
  查看生成状态
  查看日志
  查看截图
  打开本地/远程预览

/projects/:id/settings
  编辑资料
  重新生成
  重新运行 QA
```

### 11.4 上传表单字段

对应 `brief.yaml`：

```txt
店铺名称
行业类型
城市/区域
主 CTA
Google Maps URL
Booking URL
电话
邮箱
地址
营业时间
服务项目列表
Intro 文案
图片上传：Logo / Hero / Interior / Story 1 / Story 2 / Story 3
```

### 11.5 Web UI 任务状态

每个生成任务建议有状态：

```txt
draft
uploaded
validating
generating-template
processing-images
generating-data
running-codex
building
qa
ready
failed
```

### 11.6 Web UI 和 CLI 的关系

Web UI 不应该重新实现生成逻辑。

正确关系：

```txt
Web UI 表单
      ↓
生成 brief.yaml + images/
      ↓
调用 packages/core
      ↓
或调用 storefront-demo create
      ↓
生成 outputs/project-demo
      ↓
返回状态、日志、预览链接
```

### 11.7 Web UI 后续能力

可以逐步加入：

- 多模板选择：salon、restaurant、clinic、studio。
- 项目版本管理。
- 重新生成文案。
- 单独替换 Hero 图片。
- 对比两版截图。
- 一键部署 Vercel Preview。
- 客户预览链接。
- 交付包下载。
- 自动生成销售展示文档。

## 12. MVP 不做什么

第一版不要做：

- 多租户 SaaS。
- 用户登录权限。
- 在线支付。
- 复杂 CMS。
- 多页面完整官网。
- 自动爬取所有商户资料。
- AI 从零设计页面。
- 每个行业都做模板。
- 自动正式发布生产站点。

MVP 只需要证明：

```txt
brief.yaml + images/
      ↓
一条命令
      ↓
独立 Next.js 官网 Demo
```

## 13. 开发时的推荐顺序

建议按照这个顺序动手：

1. 新建 `storefront-demo-factory`。
2. 搭 pnpm workspace。
3. 从当前 The Stylist 项目提炼 `templates/salon-next`。
4. 把模板改成读取 `app/data/siteData.ts`。
5. 创建 `inputs/the-stylist/brief.yaml` 和图片。
6. 开发 `schema.ts` 和 `readBrief.ts`。
7. 开发模板复制。
8. 开发图片处理。
9. 开发 `siteDataGenerator.ts`。
10. 不接 Codex 先跑通 `--skip-codex`。
11. 接入 `codex exec`。
12. 加 build 和 QA 报告。
13. 再考虑 Playwright 截图。
14. 最后再做 Web UI。

## 14. 第一条可执行目标

新项目第一版完成后，应该能执行：

```bash
pnpm storefront-demo create ./inputs/the-stylist --skip-codex
```

然后得到：

```txt
outputs/the-stylist-demo/
```

并且可以：

```bash
cd outputs/the-stylist-demo
pnpm install
pnpm build
```

第二版再执行：

```bash
pnpm storefront-demo create ./inputs/the-stylist
```

这时会额外调用 Codex CLI 完成微调。

## 15. 最终判断

这个工具完全可以实现：

```txt
不断上传新的店铺信息和图片
      ↓
固定架构生成基础官网框架
      ↓
Codex CLI 少量针对性微调
      ↓
每个项目独立输出
      ↓
快速预览、修改、部署
```

关键是始终保持：

```txt
固定模板
固定输入协议
固定输出目录
固定 QA 流程
AI 只做有边界的微调
```

这样它才会是一条稳定的生产线，而不是每次重新赌一次 AI 的发挥。
