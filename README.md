# Storefront Demo Factory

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
