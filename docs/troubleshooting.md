# Troubleshooting

Run doctor first:

```bash
pnpm storefront-demo doctor
```

## pnpm Or Registry Errors

Symptoms:

- `ENOTFOUND registry.npmjs.org`
- `ERR_PNPM_META_FETCH_FAIL`
- install hangs on dependency download

Fix:

- Check network/DNS.
- Re-run when registry access is available.
- In restricted environments, allow network access for install/build verification.

## Next/Turbopack Sandbox Errors

Symptoms:

- `binding to a port`
- `Operation not permitted`
- build fails only inside a restricted sandbox

Fix:

- Run build/review outside that sandbox.
- The generated project should still pass `pnpm build` in a normal terminal.

## Sharp/Image Errors

Symptoms:

- unsupported format
- corrupt image
- path outside input root

Fix:

- Use JPEG, PNG, or WebP.
- Keep image paths relative to the input directory.
- Do not use `..` or absolute paths in `brief.yaml`.

## Codex Errors

Codex is optional when `--skip-codex` is used.

If Codex fails:

- Inspect `generation/codex/tune-events.jsonl`.
- Inspect `generation/codex/tune-diff.json`.
- Unauthorized changes are restored and reported as scope violations.

## Visual QA Errors

`review --visual` writes:

```txt
generation/qa/visual-qa.json
generation/qa/screenshots/desktop.png
generation/qa/screenshots/mobile.png
generation/qa/visual-server.log
```

If Chromium is missing, install Playwright browsers:

```bash
pnpm exec playwright install chromium
```
