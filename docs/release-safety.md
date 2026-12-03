# Release Safety & Node.js 24 Migration

Security boundaries, CI release gates, packaged artifact isolation, and runtime version enforcement.

## CI Release Gate (`.github/workflows/ci.yml`)

```mermaid
flowchart LR
  Push["Push / PR"] --> V["validate\npnpm check · pnpm test\nbash -n · bats tests/vps"]
  Push --> A["audit\npnpm audit --prod\n(official npmjs registry)"]
  Push --> P["production\ninject draft & archived fixtures\npnpm build · assemble-artifact\npnpm test:smoke"]
  V --> Gate["release-gate\n(requires all 3 jobs to pass)"]
  A --> Gate
  P --> Gate
```

- Configure `release-gate` as a required branch-protection check in GitHub settings.
- `audit` explicitly targets `https://registry.npmjs.org` because package mirrors may lack npm's security-audit endpoint.
- Continuous hygiene: daily `Dependency audit` workflow (`.github/workflows/dependency-audit.yml`) catches newly published high/critical advisories (including `pnpm.overrides`); weekly Dependabot PRs group minor/patch updates, keep `next` / `@next/mdx` / `eslint-config-next` in lockstep, and skip Next.js major upgrades. External link checks run weekly without blocking deploys.

## Artifact & Content Boundaries

```mermaid
flowchart LR
  subgraph Repo["Source Checkout (Local / CI)"]
    Published["Published articles\n(status: published)"]
    Private["Draft & archived articles\n(local pnpm dev only)"]
    Public["public/\n(always public — no secrets!)"]
    LocalOnly["Backups · .env* · tests · source MDX"]
  end

  Published --> Bundle["Packaged Standalone Runtime\nserver.js · package.json · node_modules\n.next/static · public/ · published manifest"]
  Public --> Bundle
  Private -. "excluded & 404 in prod" .-> Drop["Not Packaged"]
  LocalOnly -. "excluded" .-> Drop
```

| Boundary | Rule |
| --- | --- |
| Local dev (`pnpm dev`) | Binds `127.0.0.1:3000`; previews published posts and local drafts |
| Production routes | Draft and archived posts have no static paths, feeds, indexes, or OG images (`404`) |
| Standalone assembly | `scripts/vps/assemble-artifact.cjs` requires an empty destination, rejects escaping symlinks, and strips private files |
| `public/` caution | Everything placed in `public/` (including draft images) ships publicly — never store confidential media there |
| Build inputs | Working-tree builds (`ALLOW_DIRTY`) are supported; do not treat revision labels as byte-identical Git attestations |

## Node.js 24 Runtime & Migration

| Control | Enforcement |
| --- | --- |
| Local / CI / Docker | `.nvmrc` (`24`), `package.json` `engines`, and `deploy.env` (`node:24-bookworm-slim`; `DOCKER_IMAGE` override supported) |
| Local setup | `nvm install && nvm use` then `bash scripts/dev/setup.sh` (Windows: `pwsh ./scripts/dev/setup.ps1`) |
| Release guard | Artifact records build Node major; `install-release.sh` refuses install on VPS major mismatch (override only intentionally via `SKIP_NODE_VERSION_CHECK=1`) |
| Post-install guard | `install-runtime.sh` verifies `/usr/bin/node` matches the requested major via `check-node-major.sh` |

One-time migration for an existing Node.js 20 VPS (check shared `/usr/bin/node` apps first; keeps Caddy and `.env.local` untouched):

```bash
ssh <deploy-user>@wangqiwen.me /usr/bin/node -v
RUN_INSTALL=1 INSTALL_CADDY=0 RUN_SITE_CONFIG=0 pnpm deploy:vps
```

## Security Response Headers (`next.config.js`)

Sent on every response (pages, static assets, APIs, and `404`s) and asserted by smoke tests:

| Header | Value | Notes |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=31536000` | Omits `includeSubDomains` (sibling hosts are managed separately) |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME sniffing |
| `X-Frame-Options` | `SAMEORIGIN` | Blocks cross-origin framing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits cross-origin referrer leakage |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Disables unused browser sensors |
| `Content-Security-Policy` | `base-uri 'self'; form-action 'self'; frame-ancestors 'self'; object-src 'none'` | No script/style nonce allowlist (keeps static pre-rendering; does not mitigate XSS) |

## Local Packaged Smoke Test

Run after `pnpm build` (always restore normal metadata with `pnpm sync:posts` if assembly fails):

```bash
bundle="$(mktemp -d)"
pnpm sync:posts -- --published-only --silent
node scripts/vps/assemble-artifact.cjs . "$bundle"
pnpm sync:posts -- --silent
SMOKE_APP_DIR="$bundle" pnpm test:smoke
```
