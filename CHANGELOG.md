# Changelog

## v0.1.0 - 2026-07-14

### Added

- Local `storefront-demo` CLI with `doctor`, `create`, and `review` commands.
- Deterministic salon demo generation from `brief.yaml` without requiring Codex.
- Independent `salon-next` template with manifest-declared commands and Codex scopes.
- Sharp image pipeline for hero, feature, story, and logo assets.
- Generation records: manifest, normalized brief, site data, image manifest, event stream, QA reports, and failure reports.
- Static QA, install/lint/build execution, and timestamped Review reports.
- Guarded Codex tune and build repair paths with allowlists, diff records, and scope restoration.
- Read-only content review for stale merchant residue, CTA consistency, and unconfirmed facts.
- Playwright visual QA preview via `review --visual` for desktop/mobile screenshots and browser error collection.
- `doctor`, documentation, troubleshooting guide, template authoring guide, and release metadata checks.

### Verified

- `pnpm verify` passes.
- Four valid fixtures generate successfully with `--skip-codex` and build independently outside the monorepo.
- Invalid fixtures return validation errors without producing final output directories.
- Codex scope violation tests restore unauthorized changes and fail the AI stage.

### Manual Release Checks

- Run one non-blocking real Codex smoke before tagging if the local Codex service is reachable.
- Re-run the final release candidate commands from `ROADMAP.md` in a clean checkout.
