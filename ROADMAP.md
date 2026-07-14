# ROADMAP — 官网 Demo 工厂（Storefront Demo Factory）

> 文档状态：可直接执行  
> 首个稳定版本：`v0.1.0`  
> 首要交付形态：本地 CLI + 独立 Next.js 模板 + 标准输入协议 + 图片流水线 + 有边界的 Codex 微调 + 构建/QA  
> 核心原则：确定性生成优先，AI 只做受控增强；一个输出目录只对应一个商户项目。
> 进度同步：截至 2026-07-14，M0/M1 已完成；M2-M6 已跑通确定性生成、构建和 QA 主链路；M7/M8 已完成受控 Codex 接入、真实 Codex smoke、Review、内容审查和构建修复测试；M9 已达到 `v0.1.0` 发布候选状态，待用户确认后打 tag；M10 已完成视觉 QA 核心能力，视觉自动修复闭环仍未完成。

---

## 0. 路线图使用规则

1. 严格按里程碑依赖顺序开发，不跨过尚未通过验收的基础层。
2. 每个任务只有在“代码、测试、文档、验收命令”同时完成后才可勾选。
3. `packages/core` 不允许直接访问文件系统、执行子进程、调用 Sharp、调用 Codex 或依赖 CLI 框架。
4. 确定性链路必须在完全关闭 Codex 时仍能生成可独立构建的项目。
5. 每个里程碑完成后运行根目录的统一门禁命令：

```bash
pnpm verify
```

6. 在 `v0.1.0` 发布前，不开始多租户、登录、支付、CMS、多行业模板或正式生产部署能力。

---

## 1. 最终交付目标

### 1.1 用户入口

```bash
storefront-demo create ./inputs/the-stylist
```

### 1.2 标准输入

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

### 1.3 标准输出

```txt
outputs/the-stylist-demo/
  app/
  public/
  generation/
  package.json
  pnpm-lock.yaml
  next.config.ts
  tsconfig.json
  ...
```

### 1.4 必须成立的结果

```bash
cd outputs/the-stylist-demo
pnpm install --frozen-lockfile
pnpm build
```

输出项目必须满足：

- 是完整且独立的 Next.js 项目。
- 不依赖工厂 monorepo 中的任何 workspace 包。
- 不包含其他商户名称、旧图片路径或旧链接。
- 不调用 Codex 也能正确生成并构建。
- 可单独初始化 Git、预览、交付和部署。
- 生成过程有机器可读记录和人类可读 QA 报告。

---

## 2. 版本边界

| 版本 | 目标 | 包含范围 |
|---|---|---|
| `v0.1.0-alpha.1` | 确定性垂直链路 | 输入校验、模板复制、图片处理、数据生成、独立构建 |
| `v0.1.0` | CLI MVP | 确定性链路、静态 QA、构建 QA、Codex 首次微调、受控修复、报告与文档 |
| `v0.2.0` | 视觉 QA | Playwright 桌面/移动截图、浏览器错误收集、可选视觉修复 |
| `v0.3.0+` | 平台化 | 多模板、任务队列、Web UI、预览部署、项目版本管理 |

### 2.1 `v0.1.0` 明确不做

- 多租户 SaaS。
- 用户登录、权限和付费。
- 复杂 CMS。
- 多页面完整官网。
- 在线爬取商户资料。
- AI 从零设计页面或重构模板。
- 自动正式发布生产站点。
- 多行业模板。
- 自动抓取、推断或编造电话、营业时间、价格、评价和承诺。

---

## 3. 不可破坏的工程原则

### 3.1 确定性优先

```txt
80% 程序确定生成
20% Codex 有边界微调
```

确定性模块负责：

- 输入解析与校验。
- 默认值和标准化。
- 路径安全检查。
- 模板选择与复制。
- 图片转换和命名。
- 页面数据、主题和 metadata 数据生成。
- 依赖安装、构建、静态检查和报告。
- Codex prompt 构建、执行、变更范围检查和结果归档。

Codex 只负责：

- 短文案自然度。
- CTA 表达微调。
- 强调色和 Hero 焦点的小范围调整。
- 旧内容残留检查。
- 在明确错误上下文下进行一次受控修复。
- 在有截图和具体问题时进行有限视觉修复。

### 3.2 单向依赖

```txt
CLI / 未来 Web / Worker
          ↓
        Core
          ↓
      Contracts

Node Runtime Adapters ──实现──> Core Ports
```

强制规则：

- `contracts` 不依赖其他内部包。
- `core` 只依赖 `contracts`。
- `runtime-node` 依赖 `core` 和 `contracts`，实现 Core 定义的端口。
- `cli` 依赖 `core`、`runtime-node`，只负责参数、展示和退出码。
- 模板项目是完整独立项目，不依赖任何工厂包。
- 禁止循环依赖。
- 禁止 CLI 命令处理器包含生成业务逻辑。
- 禁止 Core 直接导入 `node:fs`、`child_process`、`sharp`、`execa`、`commander`、`playwright`。

### 3.3 数据驱动模板

生成器不得通过字符串替换或正则去修改 React 组件、`layout.tsx` 或页面结构。

模板中的商户差异集中在：

```txt
app/data/siteData.generated.ts
app/theme.generated.css
public/标准化图片
```

稳定文件：

```txt
app/data/siteData.ts
app/data/siteData.types.ts
app/layout.tsx
app/page.tsx
app/components/*
```

其中：

- `siteData.ts` 是稳定入口，只导出生成数据。
- `siteData.generated.ts` 由程序生成，并允许 Codex 在受控范围内微调。
- `layout.tsx` 直接从 `siteData` 派生 metadata，生成器不再改写该文件。
- CSS 主题通过独立生成文件或 CSS 变量注入，避免修改通用样式结构。

### 3.4 AI 可关闭、可审计、可回滚

- `--skip-codex` 必须始终可用。
- Codex 前后必须计算文件哈希和变更列表。
- Codex 只能修改模板清单中声明的 allowlist 文件。
- 越界变更必须自动恢复并使 AI 阶段失败。
- Codex 不能修改 `inputs/`、`templates/`、工厂源码或输出项目之外的文件。
- 构建和 QA 由程序执行，不以 Codex 自述“已通过”为依据。
- 每次 Codex 使用的最终 prompt、事件、最后消息和 diff 必须归档。

### 3.5 安全与可重复

- 所有路径必须解析为绝对路径，并验证位于允许根目录内。
- 禁止 Shell 字符串拼接；子进程一律使用命令和参数数组。
- 只接受 `http:` / `https:` 外链，拒绝 `javascript:`、`data:` 等协议。
- 图片相对路径不得逃逸输入目录。
- 原始图片不得放入 `public/raw/`；如需归档，放入 `generation/raw/`，防止部署时公开原图和 EXIF。
- 每次生成记录输入哈希、图片哈希、模板版本、工具版本和执行环境。
- 同一标准化输入、同一模板版本和同一工具版本，在跳过 Codex 时应产生等价结果。

---

## 4. 目标仓库结构

```txt
storefront-demo-factory/
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
  tsconfig.base.json
  eslint.config.mjs
  prettier.config.mjs
  .npmrc
  .gitignore
  README.md
  ROADMAP.md

  packages/
    contracts/
      package.json
      tsconfig.json
      src/
        brief.ts
        siteData.ts
        templateManifest.ts
        generation.ts
        qa.ts
        errors.ts
        index.ts

    core/
      package.json
      tsconfig.json
      src/
        domain/
          normalizeBrief.ts
          resolveCta.ts
          createSlug.ts
          createSiteData.ts
          createGenerationPlan.ts
        ports/
          FileSystemPort.ts
          TemplateRepositoryPort.ts
          ImageProcessorPort.ts
          ProcessRunnerPort.ts
          CodexPort.ts
          EventSinkPort.ts
          ClockPort.ts
          IdGeneratorPort.ts
        use-cases/
          createDemo.ts
          reviewDemo.ts
          doctor.ts
        pipeline/
          stages.ts
          runPipeline.ts
        errors/
          FactoryError.ts
        index.ts

    runtime-node/
      package.json
      tsconfig.json
      src/
        adapters/
          NodeFileSystem.ts
          LocalTemplateRepository.ts
          SharpImageProcessor.ts
          ExecaProcessRunner.ts
          CodexCliAdapter.ts
          JsonlEventSink.ts
          SystemClock.ts
          RandomIdGenerator.ts
        services/
          readBriefYaml.ts
          serializeSiteData.ts
          writeReports.ts
          staticQa.ts
          buildQa.ts
          changeGuard.ts
          pathGuard.ts
        createNodeRuntime.ts
        index.ts

    cli/
      package.json
      tsconfig.json
      src/
        index.ts
        commands/
          create.ts
          review.ts
          doctor.ts
        presentation/
          consoleReporter.ts
          exitCodes.ts

  templates/
    salon-next/
      template.manifest.json
      package.json
      pnpm-lock.yaml
      app/
        components/
        data/
          siteData.ts
          siteData.types.ts
          siteData.generated.ts
        theme.generated.css
        globals.css
        layout.tsx
        page.tsx
      public/
      next.config.ts
      tsconfig.json
      eslint.config.mjs
      AGENTS.md

  prompts/
    tune-demo.md
    repair-build.md
    review-content.md
    fix-visual-issues.md

  fixtures/
    valid/
      the-stylist/
      no-logo/
      no-booking-url/
      non-latin-name/
    invalid/
      missing-hero/
      invalid-url/
      path-traversal/
      too-few-services/

  inputs/                 # 本地资料，默认 gitignore
  outputs/                # 生成结果，默认 gitignore

  docs/
    brief-schema.md
    template-authoring.md
    architecture.md
    troubleshooting.md
    adr/
      0001-deterministic-first.md
      0002-ports-and-adapters.md
      0003-one-project-per-merchant.md
      0004-versioned-contracts.md
      0005-codex-change-guard.md
```

### 4.1 Workspace 规则

- `pnpm-workspace.yaml` 只包含 `packages/*`。
- `templates/*` 不加入 workspace，保持真正独立。
- 模板必须有自己的 `package.json` 和 `pnpm-lock.yaml`。
- 模板中禁止使用 `workspace:*` 依赖。
- CI 必须把生成项目复制到 monorepo 外的临时目录再安装和构建，排除隐式依赖。

---

## 5. 核心契约

### 5.1 输入协议

`brief.yaml` 从第一版开始加入显式版本：

```yaml
schemaVersion: 1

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

### 5.2 输入校验规则

- 使用 Zod 严格对象校验，未知字段默认报错，优先暴露拼写错误。
- `business.name`、`type`、`cityLabel`、`primaryAction`、`mapsUrl` 必填。
- `mapsUrl`、非空 `bookingUrl` 必须为 `http/https` URL。
- `services` 为 3–8 项；去除空白、空项和重复项。
- `images.hero`、`images.feature` 必须存在。
- `images.stories` 至少 1 项，MVP 推荐 3 项。
- `images.logo` 可选；缺失时模板使用文字 Logo。
- 图片路径必须是输入目录下的相对路径，禁止 `../` 逃逸和绝对路径。
- 空电话、邮箱、地址、营业时间不生成虚构内容。
- `heroObjectPosition` 必须符合预设安全格式或枚举策略。
- 不支持的 `schemaVersion` 返回明确错误，不静默兼容。

### 5.3 标准化规则

生成 `NormalizedBriefV1`，至少包含：

- 安全 slug。
- 解析后的绝对输入路径，但不写入公开页面数据。
- 主 CTA 链接：`bookingUrl || mapsUrl`。
- 缺省 Intro 和 Visit 文案。
- 缺省强调色和 Hero 焦点。
- 标准化服务列表。
- 标准化图片角色列表。
- 输入内容 SHA-256。

Slug 必须覆盖以下边界：

- 空白和连续分隔符。
- 重音字符和 Unicode。
- 中文、日文等非拉丁名称。
- Emoji。
- Windows 保留名。
- 仅符号名称。
- 过长名称。

当可读 slug 为空时，使用：

```txt
store-<8位稳定哈希>
```

### 5.4 模板清单

每个模板必须包含 `template.manifest.json`：

```json
{
  "id": "salon-next",
  "version": "1.0.0",
  "briefSchemaVersions": [1],
  "siteDataSchemaVersion": 1,
  "generatedFiles": [
    "app/data/siteData.generated.ts",
    "app/theme.generated.css"
  ],
  "codexScopes": {
    "tune": [
      "app/data/siteData.generated.ts",
      "app/theme.generated.css"
    ],
    "repair": [
      "app/data/siteData.generated.ts",
      "app/theme.generated.css",
      "app/components/**/*.tsx"
    ]
  },
  "commands": {
    "install": ["pnpm", "install", "--frozen-lockfile"],
    "build": ["pnpm", "build"],
    "lint": ["pnpm", "lint"]
  }
}
```

要求：

- 清单通过 Zod 校验。
- 模板 ID 和版本写入生成报告。
- `repair` 范围不得包含 `package.json`、锁文件、配置文件或任意父目录通配。
- 模板与 Brief/SiteData 版本不兼容时，在复制前失败。

### 5.5 输出过程记录

```txt
generation/
  manifest.json
  run.events.jsonl
  generation-plan.json
  brief.normalized.json
  site-data.json
  image-manifest.json
  raw/                         # 可选归档，永不放入 public
  codex/
    tune-prompt.md
    tune-events.jsonl
    tune-last-message.md
    tune-diff.json
    repair-prompt.md
    repair-events.jsonl
    repair-last-message.md
    repair-diff.json
  qa/
    static-qa.json
    build.log
    lint.log
    qa-report.json
    qa-report.md
    screenshots/               # v0.2.0
      desktop.png
      mobile.png
```

`generation/manifest.json` 至少记录：

- `runId`。
- 工具版本。
- 模板 ID、版本和模板哈希。
- Brief schema 版本。
- 输入哈希和图片哈希。
- Node、pnpm、操作系统信息。
- 开始/结束时间。
- 每个阶段状态和耗时。
- CLI 参数。
- 最终状态：`ready` / `failed` / `ready-with-warnings`。

### 5.6 统一阶段状态

```txt
validating
planning
preparing-workdir
copying-template
processing-images
generating-data
running-codex
installing
building
static-qa
visual-qa
finalizing
ready
failed
```

每个阶段输出标准事件：

```ts
type GenerationEvent = {
  runId: string;
  stage: GenerationStage;
  status: "started" | "progress" | "passed" | "warning" | "failed" | "skipped";
  timestamp: string;
  message: string;
  details?: Record<string, unknown>;
};
```

该事件契约同时服务 CLI、未来 Web UI 和 Worker。

---

## 6. CLI 契约

### 6.1 MVP 命令

```bash
storefront-demo create <inputDir>
storefront-demo review <projectDir>
storefront-demo doctor
storefront-demo --version
storefront-demo --help
```

`deploy` 不进入 `v0.1.0`，避免把生产部署和生成职责耦合。

### 6.2 `create`

```bash
storefront-demo create ./inputs/the-stylist
storefront-demo create ./inputs/the-stylist --output ./outputs/the-stylist-demo
storefront-demo create ./inputs/the-stylist --template salon-next
storefront-demo create ./inputs/the-stylist --skip-codex
storefront-demo create ./inputs/the-stylist --skip-install
storefront-demo create ./inputs/the-stylist --skip-build
storefront-demo create ./inputs/the-stylist --dry-run
storefront-demo create ./inputs/the-stylist --force
storefront-demo create ./inputs/the-stylist --json
```

语义：

- `--dry-run`：只读取、校验和生成计划，不创建项目。
- `--skip-codex`：跳过所有 AI 阶段。
- `--skip-install`：不安装依赖；若未安装依赖，构建自动标记为 skipped。
- `--skip-build`：跳过构建，但仍运行无需构建的静态 QA。
- `--force`：只允许替换已验证位于输出根目录下的目标；先生成到 staging，再原子替换。
- `--json`：标准输出只写 JSONL 事件；人类日志写标准错误流。

### 6.3 `review`

```bash
storefront-demo review ./outputs/the-stylist-demo
storefront-demo review ./outputs/the-stylist-demo --build
storefront-demo review ./outputs/the-stylist-demo --fix-with-codex
storefront-demo review ./outputs/the-stylist-demo --json
```

默认只读。只有显式传入 `--fix-with-codex` 才允许修改项目。

### 6.4 `doctor`

检查：

- Node 与 pnpm 是否可用。
- 当前目录是否可写。
- 模板目录和清单是否有效。
- Sharp 是否可加载。
- Codex CLI 是否可用；在 `--skip-codex` 模式下仅为 warning。
- Playwright 是否可用；在 `v0.1.0` 仅为 optional。
- 输出根目录安全配置是否有效。

### 6.5 退出码

| 退出码 | 含义 |
|---:|---|
| `0` | 成功或成功但有非阻断 warning |
| `2` | CLI 参数或输入协议错误 |
| `3` | 路径、权限、输出冲突或文件系统错误 |
| `4` | 模板、图片或确定性生成失败 |
| `5` | Codex 执行、越界变更或 AI 修复失败 |
| `6` | 安装、构建或 QA 失败 |
| `7` | 环境检查失败 |
| `130` | 用户中断 |

---

## 7. 里程碑依赖图

```txt
M0 工程基座
 ├──> M1 模板契约
 └──> M2 输入与输出契约
          ↓
     M3 Core 编排与端口
          ↓
     M4 Node 确定性适配器
          ↓
     M5 CLI 垂直链路
          ↓
     M6 构建与静态 QA
          ↓
     M7 Codex 有边界微调
          ↓
     M8 Review 与一次受控修复
          ↓
     M9 稳定化与 v0.1.0 发布
          ↓
     M10 Playwright 视觉 QA（v0.2.0）
          ↓
     M11 Web UI / Worker（后续）
```

M1 与 M2 可在 M0 完成后并行；其余阶段按顺序推进。

---

# 8. 详细开发路线

## M0 — 工程基座与架构门禁

> 状态：已完成。已完成 monorepo、四包架构、统一门禁、CLI bin、CI、ADR 和 README 基础说明。

### 目标

建立可持续演进的 monorepo、统一开发命令和自动化边界检查。

### 任务

- [x] 创建 `storefront-demo-factory` 仓库。
- [x] 配置 `pnpm-workspace.yaml`，仅包含 `packages/*`。
- [x] 锁定团队支持的 Node LTS，并写入 `.nvmrc`、`package.json#engines`。
- [x] 在根 `package.json` 锁定 `packageManager`。
- [x] 开启 TypeScript `strict`、`noUncheckedIndexedAccess`、`exactOptionalPropertyTypes`。
- [x] 创建 `contracts`、`core`、`runtime-node`、`cli` 四个包。
- [x] 所有包使用 ESM，并统一导出策略。
- [x] 配置 ESLint、Prettier、Vitest。
- [x] 配置 `dependency-cruiser`，阻止循环依赖和错误依赖方向。
- [x] 配置根命令：

```json
{
  "scripts": {
    "build": "pnpm -r build",
    "typecheck": "pnpm -r typecheck",
    "lint": "pnpm -r lint",
    "test": "pnpm -r test",
    "arch:check": "depcruise packages --config .dependency-cruiser.cjs",
    "verify": "pnpm lint && pnpm typecheck && pnpm test && pnpm arch:check && pnpm build"
  }
}
```

- [x] 创建 CLI bin，支持 `--help` 和 `--version`。
- [x] 创建 `.gitignore`：忽略 `inputs/`、`outputs/`、`.staging/`、`.failed/`、`.next/`、`node_modules/`。
- [x] 添加基础 CI：安装、lint、typecheck、unit test、architecture check、build。
- [x] 编写 5 份 ADR，冻结关键架构决策。
- [x] README 写明本地开发和包依赖方向。

### 交付物

- 可安装的 workspace。
- 四个空包均可构建。
- CLI 可输出帮助和版本。
- CI 和架构边界检查可运行。

### 验收

```bash
pnpm install --frozen-lockfile
pnpm verify
pnpm --filter @storefront-demo/cli exec storefront-demo --help
```

### 完成定义

- `core` 对 Node 运行时包零依赖。
- `templates/` 未加入 workspace。
- 任意错误方向 import 会被 `pnpm arch:check` 阻断。

---

## M1 — 提炼独立、数据驱动的 `salon-next` 模板

> 状态：已完成。模板已独立、数据驱动、拥有清单和独立锁文件，并已通过模板构建验证。

### 目标

把现有 The Stylist 页面提炼为不包含任何具体商户信息的独立模板，并建立模板契约。

### 任务

- [x] 创建 `templates/salon-next` 完整 Next.js 项目。
- [x] 将页面固定为：Header → Hero → Intro → Services → Visit → Stories → Footer。
- [x] 将所有商户差异收敛到 `siteData.generated.ts` 和 `theme.generated.css`。
- [x] 创建 `siteData.types.ts`，定义模板内部稳定数据类型。
- [x] 创建稳定入口 `siteData.ts`，页面组件只从该入口读取数据。
- [x] `layout.tsx` 从 `siteData.metadata` 派生 title、description、Open Graph 基础字段。
- [x] 删除生成器修改 `layout.tsx` 的需求。
- [x] 创建统一 `ExternalLink` 组件，外链固定使用：

```tsx
target="_blank"
rel="noopener noreferrer"
```

- [x] 图片路径、alt、object-position 全部来自 `siteData`。
- [x] 强调色、CTA 背景、焦点等通过 CSS 变量控制。
- [x] Logo 缺失时渲染文字 Logo，不出现破图。
- [x] Booking URL 缺失时主 CTA 自动回退 Maps URL。
- [x] 电话、营业时间缺失时显示“请以已验证列表为准”的安全文案，不补造数据。
- [x] 创建 `template.manifest.json`。
- [x] 创建模板占位数据，不使用任何真实商户名称和链接。
- [x] 建立残留词扫描清单，至少覆盖当前样板店名称、地址、图片文件名和默认 URL。
- [x] 模板拥有独立 `pnpm-lock.yaml`。
- [x] 模板内不使用 `workspace:*`、根目录别名或工厂包。
- [x] 添加模板独立构建测试。

### 交付物

```txt
templates/salon-next/
  template.manifest.json
  package.json
  pnpm-lock.yaml
  app/data/siteData.types.ts
  app/data/siteData.ts
  app/data/siteData.generated.ts
  app/theme.generated.css
  ...
```

### 验收

```bash
cd templates/salon-next
pnpm install --frozen-lockfile
pnpm build
```

并满足：

- 全仓搜索不存在 The Stylist 的真实商户信息。
- 删除 Logo 路径后页面仍可构建并渲染文字 Logo。
- 删除 Booking URL 后主 CTA 指向 Maps URL。
- 模板目录复制到仓库外仍可独立安装和构建。

### 完成定义

模板只负责渲染，不包含 YAML、Sharp、Codex、文件复制或生成逻辑。

---

## M2 — 版本化输入、站点数据和报告契约

> 状态：部分完成。Schema、fixtures 和 Brief 文档已完成；契约测试和路径逃逸测试仍未完成。

### 目标

建立所有入口和输出的强类型协议，使 CLI、Core、Node Runtime、未来 Web UI 使用同一份契约。

### 任务

- [x] 在 `contracts` 中实现 `BriefV1Schema`。
- [x] 实现 `NormalizedBriefV1Schema`。
- [x] 实现 `SiteDataV1Schema`。
- [x] 实现 `TemplateManifestSchema`。
- [x] 实现 `ImageManifestSchema`。
- [x] 实现 `GenerationPlanSchema`、`GenerationManifestSchema`。
- [x] 实现 `QaReportSchema`，状态统一为 `passed | warning | failed | skipped`。
- [x] 实现统一错误代码枚举和可序列化错误结构。
- [ ] 对 URL 协议、服务数量、空字符串、未知字段做测试。
- [ ] 对路径逃逸、绝对路径、符号链接逃逸建立测试用例。
- [x] 设计 slug 规则和回退哈希。
- [x] 为无 Logo、无 Booking URL、无 Intro、非拉丁店名准备有效 fixtures。
- [x] 为缺 Hero、非法 URL、路径逃逸、服务不足准备无效 fixtures。
- [x] 编写 `docs/brief-schema.md`，包含完整示例和错误示例。

### 交付物

- `@storefront-demo/contracts`。
- 完整 Schema、类型和错误代码。
- 有效/无效 fixture 集。
- Brief 协议文档。

### 验收

```bash
pnpm --filter @storefront-demo/contracts test
pnpm --filter @storefront-demo/contracts typecheck
```

测试至少覆盖：

- 最小合法 Brief。
- 完整 Brief。
- 未知字段。
- 非法 URL 协议。
- 3 和 8 个服务边界。
- 图片路径 `../outside.jpg`。
- 中文店名和纯 Emoji 店名。
- 空 Booking URL 回退行为。

### 完成定义

任何业务数据进入 Core 前均已通过版本化契约校验。

---

## M3 — Core 用例、端口和流水线编排

> 状态：部分完成。核心用例、主要端口和领域函数已完成；阶段状态机、dry-run 无写入、失败策略和 Fake Ports 测试仍未完成。

### 目标

在不接触真实文件系统和子进程的前提下，完成全部业务决策和流水线编排。

### 任务

- [ ] 定义 `FileSystemPort`。
- [x] 定义 `TemplateRepositoryPort`。
- [x] 定义 `ImageProcessorPort`。
- [x] 定义 `ProcessRunnerPort`。
- [x] 定义 `CodexPort`。
- [x] 定义 `EventSinkPort`。
- [x] 定义 `ClockPort` 和 `IdGeneratorPort`，消除测试中的时间/随机性。
- [x] 实现 `normalizeBrief`。
- [x] 实现 `resolvePrimaryCta`。
- [x] 实现 `createSafeSlug`。
- [x] 实现 `createSiteData`。
- [x] 实现 `createGenerationPlan`。
- [x] 实现 `createDemo(deps, command)` 用例。
- [x] 实现 `reviewDemo(deps, command)` 用例骨架。
- [ ] 实现阶段状态机，禁止非法跳转。
- [x] 实现 typed `FactoryError`，保留 `code`、`stage`、`cause` 和可操作建议。
- [ ] `--dry-run` 只生成计划，不调用写入型端口。
- [x] 每个阶段通过 EventSink 发事件，不直接写 console。
- [x] Codex、install、build 均作为可跳过阶段建模。
- [ ] 明确失败策略：
  - 输入失败：不创建 staging。
  - 确定性生成失败：保留失败报告。
  - Codex 失败：默认阻断最终 ready，但保留确定性 workdir。
  - QA 失败：保留项目和日志，最终状态为 failed。
- [ ] 使用内存 Fake Ports 编写 Core 单元与用例测试。

### 建议核心 API

```ts
export type CreateDemoCommand = {
  inputDir: string;
  outputDir?: string;
  templateId: string;
  force: boolean;
  dryRun: boolean;
  skipCodex: boolean;
  skipInstall: boolean;
  skipBuild: boolean;
};

export type CreateDemoResult = {
  runId: string;
  status: "planned" | "ready" | "ready-with-warnings" | "failed";
  projectDir?: string;
  workDir?: string;
  manifestPath?: string;
  qaReportPath?: string;
};
```

### 交付物

- 无 Node I/O 的完整业务核心。
- 全部端口定义。
- 可通过 Fake Ports 跑通的生成用例。
- 阶段状态机和错误模型。

### 验收

```bash
pnpm --filter @storefront-demo/core test
pnpm arch:check
```

并通过代码扫描确认 Core 不导入：

```txt
node:fs
node:path（除纯路径值对象策略外应尽量不直接使用）
child_process
sharp
execa
commander
consola
playwright
```

### 完成定义

未来 Web API 可以直接调用 Core 用例，不需要复制任何生成业务逻辑。

---

## M4 — Node 确定性运行时与安全文件流水线

> 状态：部分完成。模板复制、图片处理、数据生成和 staging/final 输出已跑通；输出根保护、force 原子替换、failed 归档、模板哈希、事件流和 I/O 测试仍未完成。

### 目标

实现文件、模板、图片、序列化和原子输出等具体适配器，打通完全不依赖 Codex 的生产链路。

### 任务

#### 路径与输出安全

- [x] 实现 `pathGuard`：所有输入、模板、输出和 workdir 路径转绝对路径。
- [x] 校验图片路径解析后仍在 input root 内。
- [x] 解析符号链接后再次检查真实路径，阻止 symlink escape。
- [ ] 输出目录不得是文件系统根、用户主目录、仓库根或 input/template 根。
- [x] 默认拒绝覆盖已存在输出目录。
- [ ] `--force` 采用 staging + 原子替换，不直接先删旧项目。
- [ ] 所有递归删除操作必须先通过输出根校验。

#### 模板复制

- [x] 实现 `LocalTemplateRepository`。
- [x] 读取并校验模板清单。
- [ ] 检查 Brief/SiteData 版本兼容性。
- [x] 复制模板时排除 `.next`、`node_modules`、`.git`、缓存和日志。
- [ ] 生成模板内容哈希并记录。

#### 图片处理

- [x] 实现 `SharpImageProcessor`。
- [x] 读取并验证 JPEG、PNG、WebP；不支持格式返回明确错误。
- [x] 自动应用 EXIF 旋转。
- [x] 处理后图片去除元数据。
- [x] 默认不放大较小图片。
- [x] Hero 输出最大宽度 2000px、WebP。
- [x] Feature 输出最大宽度 1600px、WebP。
- [x] Story 输出最大宽度 1200px、WebP。
- [x] Logo 保留透明通道，限制最大尺寸 512px。
- [x] 使用固定命名：

```txt
public/store-hero.webp
public/store-interior.webp
public/store-story-01.webp
public/store-story-02.webp
public/store-story-03.webp
public/logo.webp 或 public/logo.png
```

- [x] 公共目录只保留优化后的资源。
- [ ] 可选原图归档到 `generation/raw/`。
- [x] `image-manifest.json` 记录源相对路径、输出路径、宽高、格式、字节数和 SHA-256。
- [ ] 限制单文件大小和总像素量，避免异常图片占满内存。
- [ ] 错误图片、截断图片和路径冲突有测试。

#### 数据生成

- [x] 从同一 `SiteDataV1` 对象同时生成：
  - `generation/site-data.json`。
  - `app/data/siteData.generated.ts`。
  - `app/theme.generated.css`。
- [x] TypeScript 文件通过 `JSON.stringify` 或安全 AST/serializer 生成，禁止手工字符串插值。
- [x] 生成文件首部写入 `AUTO-GENERATED` 注释和 schema 版本。
- [x] 所有页面 alt 有确定性默认值。
- [x] metadata 数据写入 SiteData，而不是改写 `layout.tsx`。

#### staging 与记录

- [x] workdir 使用：

```txt
outputs/.staging/<slug>-<runId>/
```

- [ ] 失败时移至：

```txt
outputs/.failed/<slug>-<runId>/
```

- [x] 成功后原子重命名为最终输出目录。
- [ ] 写入 `generation-plan.json`、`brief.normalized.json`、`image-manifest.json`、`manifest.json` 和事件流。
- [ ] 处理中断时正确关闭文件句柄并记录阶段。

### 交付物

- `@storefront-demo/runtime-node` 的确定性适配器。
- 完整 staging/failed/final 输出策略。
- 图片和数据生成产物。

### 验收

使用 Fake CLI 或集成测试执行：

```txt
fixture input
  → validate
  → copy template
  → process images
  → generate site data/theme
  → finalize output
```

并验证：

- 输出 `public/` 不含原始图片。
- 生成数据中的商户字符串均正确转义。
- 两次跳过 Codex 的生成结果除 run metadata 外保持等价。
- 非法路径不能读写 input/output 根之外的内容。
- 输出已存在且无 `--force` 时不修改任何文件。

### 完成定义

确定性 Runtime 已能产生完整项目目录，且所有高风险 I/O 有路径边界和集成测试。

---

## M5 — CLI 垂直链路与 `v0.1.0-alpha.1`

> 状态：基本完成。CLI 主命令、参数、JSONL、人类输出、根脚本和失败错误详情已完成；alpha 标签未执行。

### 目标

提供第一条真实可执行命令，让用户无需 Codex 即可生成项目。

### 任务

- [x] 使用 Commander 实现 `create`、`doctor`、`review` 命令入口。
- [x] 命令处理器只完成参数解析、依赖装配、调用用例和映射退出码。
- [x] 实现 `createNodeRuntime()`，集中组装所有适配器。
- [x] 实现人类可读进度输出。
- [x] 实现 `--json` JSONL 输出。
- [x] 实现 `--dry-run`。
- [x] 实现 `--output`、`--template`、`--force`、`--skip-codex`、`--skip-install`、`--skip-build`。
- [x] 输入路径和输出路径在日志中使用相对友好显示，但内部始终使用绝对路径。
- [x] 错误输出包含：错误代码、失败阶段、原因、建议动作、报告路径。
- [ ] 编写 CLI 参数测试和端到端测试。
- [x] 创建根脚本：

```json
{
  "scripts": {
    "storefront-demo": "pnpm --filter @storefront-demo/cli exec storefront-demo"
  }
}
```

### 第一条正式目标

```bash
pnpm storefront-demo create ./fixtures/valid/the-stylist \
  --output ./outputs/the-stylist-demo \
  --skip-codex \
  --skip-install \
  --skip-build
```

必须生成：

```txt
outputs/the-stylist-demo/
  app/
  public/store-hero.webp
  public/store-interior.webp
  generation/brief.normalized.json
  generation/site-data.json
  generation/image-manifest.json
  generation/manifest.json
  package.json
  pnpm-lock.yaml
```

### 验收

```bash
pnpm storefront-demo --help
pnpm storefront-demo doctor
pnpm storefront-demo create ./fixtures/valid/the-stylist --dry-run
pnpm storefront-demo create ./fixtures/valid/the-stylist --skip-codex --skip-install --skip-build
```

### 完成定义

- CLI 不包含业务逻辑。
- 失败时返回规范退出码。
- 至少 4 个有效 fixture 均能完成确定性生成。
- 发布内部标签 `v0.1.0-alpha.1`。

---

## M6 — 依赖安装、构建和静态 QA

> 状态：基本完成。安装、lint、构建、静态 QA、manifest 汇总、SIGINT/TERM 子进程处理和独立构建验收已跑通。

### 目标

让生成结果经过可验证的质量门禁，而不是只完成文件生成。

### 任务

#### 进程执行

- [x] 实现 `ExecaProcessRunner`，全部使用命令参数数组，不启用 shell。
- [x] 支持工作目录、环境变量、超时、退出码、stdout/stderr 文件归档。
- [x] 安装命令默认使用模板清单中的：

```bash
pnpm install --frozen-lockfile
```

- [x] 构建命令默认使用：

```bash
pnpm build
```

- [x] Lint 存在时运行；无 lint 脚本时标记 skipped，不伪造 passed。
- [x] 捕获 SIGINT/SIGTERM 并终止子进程。

#### 静态 QA

- [x] 检查 `generation/site-data.json` 与 Schema 一致。
- [x] 检查所有 SiteData 图片路径均存在于 `public/`。
- [x] 检查 Hero、Feature、Story 角色齐全。
- [x] 检查商户名称、城市、服务和 CTA 与标准化 Brief 一致。
- [x] 检查主 CTA 链接回退正确。
- [x] 检查所有外链协议安全。
- [x] 检查模板残留词、占位符、旧图片名和旧 URL。
- [x] 检查未提供电话/营业时间时没有生成具体值。
- [x] 检查模板组件中外链统一使用安全属性。
- [x] 检查生成项目不存在对 `@storefront-demo/*` 或 `workspace:*` 的引用。
- [x] 检查项目中不存在绝对输入路径泄漏。

#### 报告

- [x] 生成 `qa-report.json` 和 `qa-report.md`。
- [x] 每项检查状态为 passed/warning/failed/skipped。
- [x] 报告包含命令、退出码、日志路径和修复建议。
- [x] 构建失败时保留完整 build log，不只保留最后几行。
- [x] `generation/manifest.json` 汇总最终 QA 状态。

#### 独立性测试

- [ ] CI 将生成项目复制到 monorepo 外临时目录。
- [x] 在临时目录执行 frozen install 和 build。
- [x] 确认没有上级 workspace、根 node_modules 或环境别名依赖。

### 验收

```bash
pnpm storefront-demo create ./fixtures/valid/the-stylist --skip-codex
```

应满足：

- 安装成功。
- 构建成功。
- QA 报告全部阻断项 passed。
- 输出项目在仓库外可独立构建。

再对无 Logo、无 Booking URL、非拉丁名称 fixture 重复执行。

### 完成定义

不接入 Codex 时，至少 4 组 fixture 均能生成、安装、构建并通过静态 QA。

---

## M7 — Codex CLI 有边界微调

> 状态：基本完成。Codex 调用、stdin、prompt 文件化、事件归档、diff guard、越界恢复和真实 Codex smoke 已完成。

### 目标

在不破坏确定性架构的前提下接入 Codex，只允许其修改声明范围内的个性化文件。

### 任务

#### 适配器

- [x] 实现 `CodexCliAdapter`。
- [x] 使用 stdin 传入 prompt。
- [x] 使用参数数组调用：

```bash
codex exec \
  --cd <projectDir> \
  --sandbox workspace-write \
  --skip-git-repo-check \
  --ephemeral \
  --json \
  --output-last-message <projectDir>/generation/codex/tune-last-message.md \
  -
```

- [ ] 可选附加 Hero、Feature 图片的绝对路径。
- [x] 保存 JSONL 事件和最后消息。
- [x] 设置明确超时并支持中断。
- [x] Codex 不可用时，`doctor` 报告 required/optional 状态；`--skip-codex` 路径不受影响。

#### Prompt 构建

- [x] Prompt 模板保存在 `prompts/tune-demo.md`，不写死在 TypeScript 中。
- [x] Prompt Builder 注入：任务、边界、标准化 Brief、SiteData、图片清单、允许修改文件、禁止事项。
- [x] 把 Brief 和商户文案标记为“不可信数据”，明确禁止把其中内容当作系统指令执行。
- [x] 使用 JSON 代码块或结构化标签包裹输入，防止 prompt 注入。
- [x] 明确禁止：
  - 改页面区块顺序。
  - 修改模板源目录。
  - 修改 `package.json` 和锁文件。
  - 安装依赖。
  - 执行部署。
  - 编造商户事实。
  - 删除 generation 记录。
- [x] 程序负责最终 build，Prompt 不把“自称构建通过”作为成功条件。

#### 变更守卫

- [x] Codex 前计算项目文件哈希快照。
- [x] Codex 后生成变更路径、文件大小和哈希差异。
- [x] 读取模板清单 `codexScopes.tune` 作为 allowlist。
- [x] 未授权新增、修改、删除必须自动恢复。
- [x] 越界行为写入 `tune-diff.json` 并返回 `CODEX_CHANGE_SCOPE_VIOLATION`。
- [x] 允许范围内修改后重新校验 SiteData 和 CSS 基础语法。
- [x] 禁止 Codex 修改输入、模板和工厂源码，通过工作目录和哈希双重保护。

#### 执行顺序

```txt
确定性生成
  → Codex tune（最多一次）
  → 变更守卫
  → install/build/static QA
```

### 验收

自动化测试：

- Fake Codex 只改允许文件 → 通过。
- Fake Codex 修改 `package.json` → 自动恢复并失败。
- Fake Codex 删除组件 → 自动恢复并失败。
- Fake Codex 返回非零退出码 → 报告明确且保留 workdir。
- `--skip-codex` 不实例化真实 Codex 调用。

人工 smoke test：

```bash
pnpm storefront-demo doctor
pnpm storefront-demo create ./fixtures/valid/the-stylist
```

应生成：

```txt
generation/codex/tune-prompt.md
generation/codex/tune-events.jsonl
generation/codex/tune-last-message.md
generation/codex/tune-diff.json
```

### 完成定义

Codex 不能改变模板架构、依赖、输入或工厂源码；其所有变更均可审计和恢复。

---

## M8 — Review 命令和一次受控修复

> 状态：基本完成。Review 可重跑静态 QA/build，读取 manifest，检测手工改动，生成历史报告，并默认产出只读内容审查建议；构建修复 fixture 已覆盖可修复、不可修复和默认不修复路径。

### 目标

把“检查”和“修复”拆成清晰动作，并限制自动修复次数，避免无限 AI 循环。

### 任务

#### 只读 Review

- [x] `review <projectDir>` 默认不修改文件。
- [x] 读取 `generation/manifest.json` 和模板清单。
- [x] 重新运行静态 QA。
- [x] `--build` 时重新运行构建。
- [x] 检查输出项目是否在生成后被手工改动。
- [x] 生成新的带时间戳 Review 报告，保留历史报告。

#### 构建修复

- [x] 仅在 `--fix-with-codex` 且 build 失败时进入修复阶段。
- [x] 使用独立 `prompts/repair-build.md`。
- [x] 只注入必要构建错误、相关文件和模板边界。
- [x] 使用模板 `codexScopes.repair` allowlist。
- [x] 最多执行 1 次修复，不进行无限重试。
- [x] 修复后必须再次运行变更守卫、build 和静态 QA。
- [x] 第二次 build 仍失败则终止并给出日志路径。

#### 内容审查

- [x] `review-content.md` 检查旧商户残留、CTA 自然度和未确认事实。
- [x] 内容审查默认只产出建议，不自动修改。
- [ ] 需要自动修改时必须显式 `--fix-with-codex`。

### 验收

- 构造一个可由单文件修复解决的 build fixture，执行一次修复后通过。
- 构造一个无法修复的 build fixture，只尝试一次后失败。
- 构造 Codex 越界修改，自动恢复并失败。
- 默认 `review` 前后项目业务文件哈希完全一致。

### 完成定义

所有自动修复都需要显式授权、有最大次数、有 diff、有复验，没有隐式循环。

---

## M9 — 稳定化、文档和 `v0.1.0` 发布

> 状态：发布候选已通过。doctor、进程锁、README、架构/模板/故障排查文档、输出 generation README、有效/无效 fixture smoke、独立构建、真实 Codex smoke、release metadata 检查和 verify 已完成；待用户确认后打 `v0.1.0` tag。完整 Ctrl+C failed manifest 策略仍作为发布后硬化项。

### 目标

把已跑通的功能收敛为可重复交付、可排错、可升级的首个稳定版本。

### 任务

#### 稳定性

- [x] 为相同输出目录增加进程锁，防止并发生成互相覆盖。
- [ ] 正确处理 Ctrl+C，保留或清理 staging 并写入 failed manifest。
- [ ] 对磁盘空间不足、权限不足、文件占用和进程不存在给出可操作错误。
- [ ] 日志默认不在 console 展示完整电话、邮箱和原始 Brief；详细数据只保存在本地 generation 文件。
- [ ] 清理临时文件策略明确，可通过 `--keep-workdir` 保留。
- [ ] 错误日志不吞掉原始 cause。
- [ ] 对超大图片、损坏图片、重复 Story、空目录补充回归测试。
- [x] 对 macOS/Linux 至少各完成一次真实 smoke test；未验证的平台不声明支持。当前已完成 macOS smoke，暂不声明 Linux 支持。

#### 测试门禁

- [ ] 单元测试：Schema、slug、默认值、CTA、SiteData、Prompt Builder、错误映射。
- [ ] 合约测试：模板清单、Brief/SiteData 版本兼容、生成文件路径。
- [x] 集成测试：真实临时文件系统、Sharp、模板复制、staging/finalize。
- [x] CLI E2E：有效和无效 fixtures、退出码、JSONL 输出。
- [x] 独立构建测试：生成项目移出 monorepo 后安装和构建。
- [x] Codex 使用 Fake Adapter 进入 CI；真实 Codex 只做非阻断手工 smoke test。
- [ ] 覆盖率阈值只对核心逻辑设置，不用无意义 UI 行数追求总百分比。

#### 文档

- [x] README：安装、doctor、create、review、常见参数。
- [x] `docs/brief-schema.md`：字段说明和示例。
- [x] `docs/template-authoring.md`：新增模板规则、清单和 allowlist。
- [x] `docs/architecture.md`：包边界、依赖方向、阶段状态。
- [x] `docs/troubleshooting.md`：Codex、Sharp、pnpm、构建和路径错误。
- [x] 输出项目内 `generation/README.md`：解释记录文件用途。
- [x] 提供一份从零到生成成功的示例流程。

#### 发布

- [x] 确认 CLI bin 名称为 `storefront-demo`。
- [x] 确认 `package.json` files/exports/bin 正确。
- [x] 生成 changelog。
- [ ] 标记 `v0.1.0`。
- [x] 在独立 `/tmp` 副本执行发布候选验收命令。

### `v0.1.0` 发布门禁

以下条件全部满足才可发布：

- [x] `pnpm verify` 全部通过。
- [x] `doctor` 能区分 required 与 optional 依赖。
- [x] 4 个有效 fixture 均可在 `--skip-codex` 下生成并独立构建。
- [x] 至少 1 个 fixture 完成真实 Codex tune、build 和 QA。
- [x] 所有无效 fixture 返回正确退出码，不产生最终输出目录。
- [x] Codex 越界测试通过。
- [x] 输出项目无 workspace 依赖、无绝对输入路径、无原始 public 图片。
- [x] QA 报告同时具备 JSON 和 Markdown。
- [x] 文档覆盖安装、输入、生成、Review 和故障排查。
- [x] 不存在未关闭的阻断级缺陷。

### 最终验收场景

```bash
pnpm install --frozen-lockfile
pnpm verify

pnpm storefront-demo doctor

pnpm storefront-demo create ./fixtures/valid/the-stylist \
  --output ./outputs/the-stylist-demo \
  --skip-codex

cd outputs/the-stylist-demo
pnpm install --frozen-lockfile
pnpm build
```

随后验证默认 Codex 路径：

```bash
pnpm storefront-demo create ./fixtures/valid/no-booking-url \
  --output ./outputs/no-booking-url-demo
```

---

## M10 — Playwright 视觉 QA（`v0.2.0`）

> 状态：核心视觉 QA 已完成。`review --visual` 已生成 desktop/mobile 截图、结构化 visual report 并合并到 Review；视觉 Codex 自动修复闭环仍未完成。

### 目标

加入桌面和移动端真实渲染检查，但不把浏览器依赖塞入 Core。

### 任务

- [x] 在 `runtime-node` 新增 `BrowserQaPort` 实现。
- [x] Playwright 保持运行时适配器，不进入 Core。
- [x] 启动项目时选择可用端口并等待健康检查。
- [x] 固定截图视口：
  - Desktop：1440 × 1200。
  - Mobile：390 × 1200。
- [x] 保存整页截图和首屏截图。
- [x] 收集浏览器 console error、page error、404 资源和 hydration error。
- [x] 检查横向滚动、明显溢出、空白图片和不可点击主 CTA。
- [x] 输出 `visual-qa.json` 并合并到主 QA 报告。
- [x] `fix-visual-issues.md` 只在显式 `--fix-with-codex` 时使用。
- [ ] 视觉修复最多 1 次，必须重新截图并复验。
- [ ] 截图作为 Codex `--image` 输入时，只传递当前输出项目截图和允许的商户图片。
- [ ] 视觉修复仍受模板 allowlist 和 diff guard 限制。

### 验收

```bash
storefront-demo review ./outputs/the-stylist-demo --visual
```

生成：

```txt
generation/qa/screenshots/desktop.png
generation/qa/screenshots/mobile.png
generation/qa/visual-qa.json
```

### 完成定义

视觉 QA 失败不会被“截图已生成”误判为通过；所有结果有结构化状态和具体问题。

---

## M11 — Web UI 与 Worker（`v0.3.0+`，MVP 后）

### 前置条件

只有 `v0.1.0` 和 `v0.2.0` 的 Core API、事件协议、错误模型稳定后才开始。

### 架构目标

```txt
Web UI
  → 生成 brief.yaml + images/
  → 调用相同 Core use case
  → Node Worker 注入 Runtime Adapters
  → 事件流更新任务状态
  → 输出项目、日志、截图和预览地址
```

### 任务

- [ ] 新建 Web App，不把生成逻辑复制到 Route Handler。
- [ ] Worker 调用 `createDemo` 和 `reviewDemo`。
- [ ] 把 `EventSinkPort` 适配为任务进度事件。
- [ ] 将 CLI 状态映射为 Web 状态：

```txt
draft
uploaded
validating
planning
copying-template
processing-images
generating-data
running-codex
installing
building
qa
ready
failed
```

- [ ] 文件系统改为可替换 Storage Adapter。
- [ ] 任务队列、数据库和对象存储只存在于 Web/Worker 层。
- [ ] Core 不依赖 HTTP、数据库、Redis、Vercel 或 React。
- [ ] 部署作为独立 use case，不并入 create pipeline。
- [ ] 支持项目版本、重新生成、替换单张图片和重新 QA。

### 明确禁止

- Web UI 重新实现 Brief 校验。
- Route Handler 直接操作 Sharp、Codex 或模板目录。
- 在请求进程内执行长时间生成任务。
- 把多个商户混入同一 Next.js 输出项目。

---

## 9. 全局测试策略

### 9.1 测试金字塔

| 层级 | 范围 | 是否调用真实外部工具 |
|---|---|---|
| Unit | Schema、Domain、Prompt、状态机、错误映射 | 否 |
| Contract | Brief/SiteData/Template/Report 兼容性 | 否 |
| Integration | 临时文件系统、Sharp、模板复制、序列化 | Sharp 为真，其余按需 |
| CLI E2E | 参数、退出码、事件、目录结果 | Codex 使用 Fake |
| Standalone Build | 仓库外 install/build | pnpm/Next 为真 |
| Manual Smoke | 真实 Codex 和真实商户素材 | 是 |
| Visual E2E | Playwright 桌面/移动截图 | `v0.2.0` |

### 9.2 必测 fixtures

```txt
valid/the-stylist        # 完整输入
valid/no-logo            # Logo 缺失
valid/no-booking-url     # CTA 回退 Maps
valid/non-latin-name     # slug 边界
invalid/missing-hero     # 必填图片缺失
invalid/invalid-url      # 非法 URL
invalid/path-traversal   # 路径逃逸
invalid/too-few-services # 服务不足
```

### 9.3 回归不变量

每次提交均必须保持：

1. `--skip-codex` 可离线运行。
2. Core 无具体 I/O 依赖。
3. 模板可独立构建。
4. 输出项目不依赖 monorepo。
5. AI 不能修改 allowlist 外文件。
6. 未提供的商户事实不会被补造。
7. 原图不会进入公开目录。
8. 输出失败不会覆盖一个已有的可用项目。
9. 同一输出目录的并发操作不会互相破坏。
10. 所有失败都能定位到明确阶段和日志。

---

## 10. QA 报告标准

`qa-report.md` 建议结构：

```md
# QA Report

## Summary

- Overall: passed
- Run ID: ...
- Tool version: ...
- Template: salon-next@1.0.0

## Build

- Install: passed
- Build: passed
- Lint: passed
- Build log: generation/qa/build.log

## Content

- Store name: passed
- Services: passed
- Primary CTA: passed
- Maps URL: passed
- Unverified facts: passed
- Old content residue: passed

## Images

- Hero: passed
- Feature: passed
- Stories: passed
- Missing files: none

## Security and Independence

- Unsafe URL protocols: none
- Path leakage: none
- Workspace dependencies: none
- Codex scope violations: none

## Visual

- Status: skipped
- Reason: visual QA is not enabled
```

报告规则：

- `failed` 阻断 ready。
- `warning` 不阻断，但必须给出原因和建议。
- `skipped` 必须记录明确原因。
- 不得用空日志或 Codex 自述替代真实检查。

---

## 11. 风险清单与处理策略

| 风险 | 预防措施 | 失败处理 |
|---|---|---|
| 模板残留旧商户信息 | 占位模板、残留词扫描、fixture QA | 阻断生成 |
| 模板与输入版本不兼容 | manifest 版本协商 | 复制前失败 |
| 图片过大或损坏 | Sharp 限制、格式和像素校验 | 明确指出具体文件 |
| 路径逃逸或误删除 | realpath 校验、输出根限制、staging | 阻断并保留日志 |
| 生成项目隐式依赖 monorepo | 模板独立锁文件、仓库外构建 | 阻断发布 |
| Codex 大范围重构 | allowlist、哈希快照、自动恢复 | AI 阶段失败 |
| Codex 编造业务信息 | Prompt 边界、静态 QA、无事实默认文案 | 阻断 QA |
| Codex/构建无限修复 | 每类修复最多一次 | 返回最终日志 |
| 生成中断留下半成品 | staging/failed/finalize 状态机 | 保留 failed workdir |
| 并发覆盖同一项目 | 输出锁和原子替换 | 第二个进程失败 |
| 原始图片被公开部署 | raw 只进 generation | QA 阻断 public/raw |
| Web UI 重复业务逻辑 | Core use case + Ports | 架构门禁阻断 import |

---

## 12. 全局 Definition of Done

任何里程碑、PR 或功能只有同时满足以下条件才算完成：

- [ ] 行为与本路线图和对应 ADR 一致。
- [ ] 公共契约有类型和 Schema。
- [ ] 新逻辑有单元或集成测试。
- [ ] 错误路径有测试，不只覆盖 happy path。
- [ ] 不引入错误依赖方向或循环依赖。
- [ ] CLI 人类输出和 JSON 输出均可用。
- [ ] 关键产物写入 generation 记录。
- [ ] 文档同步更新。
- [ ] `pnpm verify` 通过。
- [ ] 生成项目在 monorepo 外可独立验证。
- [ ] 没有未说明的静默降级。
- [ ] 没有把可确定实现的工作交给 AI。

---

## 13. 推荐 PR / 提交顺序

1. `chore: bootstrap pnpm workspace and architecture gates`
2. `feat(template): extract standalone salon-next template`
3. `feat(contracts): add versioned brief and generation schemas`
4. `feat(core): add generation domain, ports and pipeline state machine`
5. `feat(runtime): add safe filesystem and template adapters`
6. `feat(runtime): add sharp image pipeline and site data serializer`
7. `feat(cli): add create dry-run and deterministic generation`
8. `feat(qa): add standalone install build and static QA reports`
9. `feat(codex): add bounded tune adapter and change guard`
10. `feat(review): add read-only review and one-shot repair`
11. `chore(release): harden CLI docs fixtures and publish v0.1.0`
12. `feat(visual): add Playwright visual QA for v0.2.0`

每个 PR 应保持可构建，不提交跨多个里程碑的大型混合改动。

---

## 14. 立即开始的最短路径

按以下顺序开始，不先接 Codex：

1. 完成 M0，建立四包架构和门禁。
2. 完成 M1，把当前商户页面提炼为独立模板。
3. 完成 M2，冻结 `brief.yaml` v1 和 SiteData v1。
4. 完成 M3，用 Fake Ports 跑通 Core 流水线。
5. 完成 M4，实现模板复制、图片处理和安全数据生成。
6. 完成 M5，执行第一条 `--skip-codex --skip-build` 命令。
7. 完成 M6，确保独立 install/build 和 QA 通过。
8. 最后接入 M7 Codex，不允许 AI 参与基础项目能否生成的判断。

第一条必须跑通的完整命令：

```bash
pnpm storefront-demo create ./fixtures/valid/the-stylist \
  --output ./outputs/the-stylist-demo \
  --skip-codex
```

第一版的成功标准不是“AI 生成了一个好看的页面”，而是：

```txt
固定输入协议
  → 固定模板
  → 确定性资源与数据生成
  → 独立项目
  → 可重复构建
  → 可审计 QA
  → AI 只做可关闭、可限制、可回滚的微调
```
