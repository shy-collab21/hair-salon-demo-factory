# Architecture

Storefront Demo Factory is a deterministic-first local CLI.

```txt
cli -> runtime-node -> core -> contracts
```

- `contracts`: Zod schemas and shared types for brief, site data, template manifest, generation manifest, errors, and QA reports.
- `core`: business decisions and pipeline orchestration. It does not import Node filesystem APIs, child processes, Sharp, Commander, Codex, or Playwright.
- `runtime-node`: adapters for filesystem, YAML, Sharp image processing, process execution, Codex CLI, static QA, Review, and Playwright visual QA.
- `cli`: Commander argument parsing, human output, JSONL events, and exit-code mapping.
- `templates/salon-next`: standalone Next.js template. It is not a workspace package and must not import factory packages.

## Pipeline

```txt
validate brief
  -> create plan
  -> prepare staging workdir
  -> copy template
  -> process images
  -> generate SiteData/theme
  -> optional Codex tune
  -> install/lint/build
  -> static QA
  -> finalize output
```

Review re-reads generation records, runs static QA, optionally builds, and optionally runs Playwright visual QA.

## Records

Every generated project writes `generation/manifest.json`, `events.jsonl`, normalized input, image manifest, site data, QA reports, review reports, and optional Codex artifacts.

Codex changes are guarded by template allowlists and pre/post file snapshots. Unauthorized additions, modifications, and deletions are restored and reported.
