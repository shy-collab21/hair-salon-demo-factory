# Template Authoring

Templates live under `templates/` and are standalone projects, not workspace packages.

The MVP template is `templates/salon-next`.

## Required Files

```txt
template.manifest.json
package.json
pnpm-lock.yaml
app/data/siteData.types.ts
app/data/siteData.ts
app/data/siteData.generated.ts
app/theme.generated.css
```

Generated merchant differences must stay in:

- `app/data/siteData.generated.ts`
- `app/theme.generated.css`
- optimized images under `public/`
- machine records under `generation/`

Do not make the factory rewrite React components for merchant data.

## Manifest

`template.manifest.json` declares schema compatibility, generated files, commands, residue terms, and Codex scopes.

Codex scopes are security boundaries:

- `codexScopes.tune`: small copy/theme edits.
- `codexScopes.repair`: one build repair attempt.

Keep scopes as narrow as possible. Never include `package.json`, lockfiles, input directories, template source directories, or factory source files.

## Independence Rules

Templates must build outside the monorepo:

```bash
cd templates/salon-next
pnpm install --frozen-lockfile
pnpm build
```

They must not use:

- `workspace:*`
- `@storefront-demo/*`
- root aliases
- factory-only environment assumptions
