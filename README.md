# Storefront Demo Factory

## Copy-Paste Quick Start

If you only want to use this tool, follow these steps exactly.

### 1. Install Or Run The CLI

For a one-off run after the package is published:

```bash
pnpm dlx @storefront-demo/cli doctor
```

Or install it once:

```bash
pnpm add -g @storefront-demo/cli
storefront-demo doctor
```

The installed CLI carries its built-in `salon-next` template and Codex prompts, so your current directory only needs the merchant input folder and whichever output directory you choose.

If you are developing the tool itself, use the source workflow instead:

Choose or create any folder where you want to keep this tool. The path below uses `~/Desktop/storefront-demo-work` as an example; you can replace it with your own folder.

```bash
mkdir -p ~/Desktop/storefront-demo-work
cd ~/Desktop/storefront-demo-work
git clone https://github.com/shy-collab21/hair-salon-demo-factory.git storefront-demo-factory
cd storefront-demo-factory
```

Then install and build the local development CLI:

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm storefront-demo doctor
```

`pnpm build` is required after cloning. The CLI command is generated into `packages/cli/dist/`, and that build output is not committed to Git.

### 2. Create One Input Folder

Create this structure in any work folder:

```txt
inputs/tony-hair/
  brief.yaml
  images/
    hero.png
    interior.png
    detail-1.png
    detail-2.png
    detail-3.png
```

### 3. Fill `brief.yaml`

Use real `http://` or `https://` links. `mapsUrl` cannot be empty.

```yaml
schemaVersion: 1

business:
  name: "Hershesons"
  type: "Hair and beauty salon"
  cityLabel: "London salons"
  primaryAction: "Book Now"
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Hershesons%20London"
  bookingUrl: "https://hershesons.zenoti.com/webstoreNew/services"
  phone: ""
  email: "support@hershesons.com"
  address: ""
  openingHours: ""

services:
  - Haircuts
  - Blow-dries
  - Brow shaping and tinting

copy:
  intro: "Book hair and beauty appointments through Hershesons."
  words:
    eyebrow: "London salons"
    heading: "Hershesons"
    description: "A focused concept preview for Hershesons, pairing real imagery with a clear sense of the salon experience. Use booking and verified listings to check current details before you visit."
  introSection:
    eyebrow: "Consultation-led care"
    body:
      - "Explore a considered salon experience shaped around haircuts, blow-dries, and brow appointments."
      - "This concept preview uses provided imagery and verified public information while avoiding unconfirmed prices, services, and opening times."
  visitNote: "Open the listing for directions and live place details."

images:
  hero: "images/hero.png"
  feature: "images/interior.png"
  stories:
    - title: "Tap, Book, Earn"
      file: "images/detail-1.png"
    - title: "Hair Miles Rewards"
      file: "images/detail-2.png"
    - title: "Salon Detail"
      file: "images/detail-3.png"

style:
  accentColor: "#111111"
  mood: "modern editorial"
  heroObjectPosition: "center 50%"
```

The image paths in `brief.yaml` must match the real file names. If your files are `.png`, write `.png`; if they are `.jpg`, write `.jpg`.

### 4. Generate The Demo

With an installed CLI:

```bash
storefront-demo create ./inputs/tony-hair \
  --output ./outputs/hershesons-demo \
  --force
```

For the full AI-assisted path:

```bash
pnpm storefront-demo create ./inputs/tony-hair \
  --output ./outputs/hershesons-demo \
  --force
```

For the safer deterministic path without Codex:

```bash
pnpm storefront-demo create ./inputs/tony-hair \
  --output ./outputs/hershesons-demo \
  --skip-codex \
  --force
```

`--output` can point anywhere you want; it does not need to live inside the factory repository.

### 5. Open The Generated Site

```bash
cd ./outputs/hershesons-demo
pnpm start
```

Then open the local URL shown in the terminal.

### 6. Understand `outputs/.failed`

If generation fails, the tool saves the failed attempt under:

```txt
outputs/.failed/<name>-<runId>/
```

That folder is an old failed run archive. It does not mean the current run is still failing. The current run is only failed when the terminal ends with `Status: failed`. A successful run ends with `Status: ready`.

When Codex is running, it can take a few minutes. The tool writes Codex audit files into:

```txt
generation/codex/
  tune-prompt.md
  tune-events.jsonl
  tune-last-message.md
  tune-diff.json
```

---

Storefront Demo Factory turns a versioned local merchant brief and image pack into an independent Next.js storefront demo project.

The project is intentionally deterministic first:

- `contracts` defines versioned input, template, generation, and QA contracts.
- `core` owns business decisions and pipeline orchestration without Node I/O.
- `runtime-node` implements filesystem, image, process, Codex, and reporting adapters.
- `cli` parses commands, renders output, maps exit codes, and calls Core through runtime adapters.

## Local Development

```bash
pnpm install --frozen-lockfile
pnpm verify
pnpm --filter @storefront-demo/cli exec storefront-demo --help
```

Useful root commands:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm arch:check
pnpm build
pnpm verify
pnpm storefront-demo --help
```

## Generate A Demo

Prepare an input directory:

```txt
fixtures/valid/the-stylist/
  brief.yaml
  images/
    hero.jpg
    interior.jpg
    detail-1.jpg
    detail-2.jpg
    detail-3.jpg
    logo.png
```

Run the deterministic path:

```bash
pnpm storefront-demo doctor
pnpm storefront-demo create ./fixtures/valid/the-stylist \
  --output ./outputs/the-stylist-demo \
  --skip-codex
```

Review an existing output:

```bash
pnpm storefront-demo review ./outputs/the-stylist-demo
pnpm storefront-demo review ./outputs/the-stylist-demo --build
pnpm storefront-demo review ./outputs/the-stylist-demo --visual
```

Generated projects are standalone Next.js apps:

```bash
cd outputs/the-stylist-demo
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Useful options:

- `--skip-codex`: disables AI tune and uses only deterministic generation.
- `--skip-install`: skips dependency installation in the generated project.
- `--skip-build`: skips build after generation.
- `--force`: replaces an existing output through staging/finalize.
- `--dry-run`: resolves the plan without writing a project.
- `--json`: emits machine-readable pipeline events.
- `--fix-with-codex`: allows one Codex repair attempt after build failure.
- `review --visual`: runs Playwright desktop/mobile visual QA and writes screenshots.

## Package Boundaries

Dependencies are one-way:

```txt
cli -> runtime-node -> core -> contracts
```

`runtime-node` may also depend directly on `contracts`. `templates/*` are never part of the workspace; each template must remain independently installable and buildable.

`packages/core` must not import filesystem APIs, child processes, Sharp, Execa, Commander, Playwright, or other runtime adapters.

## Reports

Each output project contains:

```txt
generation/
  manifest.json
  events.jsonl
  brief.normalized.json
  site-data.json
  image-manifest.json
  qa/
    qa-report.json
    qa-report.md
    visual-qa.json
    screenshots/
  reviews/
```

`manifest.json` is the run ledger. `qa-report.md` is the human-readable gate report. `visual-qa.json` is created by `review --visual`.

## Docs

- [Brief schema](docs/brief-schema.md)
- [Architecture](docs/architecture.md)
- [Template authoring](docs/template-authoring.md)
- [Troubleshooting](docs/troubleshooting.md)
