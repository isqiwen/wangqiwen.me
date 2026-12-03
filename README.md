# Qiwen Wang's Blog

Personal publishing platform built with Next.js 15, MDX, Tailwind CSS, SWR, and optional Upstash Redis.

## Architecture

```mermaid
flowchart LR
  MDX["content/posts/**/*.mdx"] --> Sync["pnpm sync:posts"]
  Sync --> Manifest["posts/manifest.json"]
  Manifest --> Build["Next.js 15 Static Build"]
  Build --> Artifact["Standalone Tarball"]
  Artifact --> Systemd["systemd (127.0.0.1:3000)"]
  Caddy["Caddy (:80 / :443)"] --> Systemd
  Browser["Reader Browser"] --> Caddy
  Browser -. "async views" .-> API["/api/view · /api/posts/views"]
  API -. "optional (2s timeout)" .-> Redis["Upstash Redis"]
```

## Quick Start

Requires **Node.js 24 LTS** (`.nvmrc`) and **pnpm 10** (Corepack).

| Platform | Setup Command | Start Dev Server |
| --- | --- | --- |
| macOS / Linux | `bash scripts/dev/setup.sh` | `pnpm dev` |
| Windows PowerShell | `pwsh ./scripts/dev/setup.ps1` | `pnpm dev` |

- Preview at <http://127.0.0.1:3000> (shows both published posts and local drafts).
- Local development requires no `.env` file. To connect Upstash Redis locally, copy `.env.example` to `.env.local`.

## Publishing Flow

```mermaid
flowchart LR
  New["pnpm new:post"] --> Edit["Edit article.mdx\n+ public/images/<id>/"]
  Edit --> Preview["pnpm dev\n(draft preview)"]
  Preview --> Publish["Set status: published\npnpm sync:posts"]
  Publish --> Gate["pnpm check\npnpm test\npnpm build"]
  Gate --> Deploy["pnpm deploy:vps"]
```

Create a new draft:

```bash
pnpm new:post --id my-first-post --title "My First Post" --description "A short summary."
```

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Run local Turbopack dev server on `127.0.0.1:3000` |
| `pnpm new:post` | Scaffold a draft post and sync metadata |
| `pnpm sync:posts` | Normalize frontmatter metadata and rebuild `posts/manifest.json` |
| `pnpm check` | Verify manifest sync, post lint, ESLint, and TypeScript |
| `pnpm test` | Run unit tests (`tests/*.test.ts`) |
| `pnpm build` | Build production standalone output (published posts only) |
| `pnpm deploy:vps` | Validate, build Linux artifact, upload, restart, and health-check VPS |
| `pnpm backup:content` | Snapshot posts, catalogs, manifest, images, and `site.config.js` |

## First-Time VPS Deployment

1. Configure identity in [site.config.js](site.config.js) and server defaults in [deploy.env](deploy.env).
2. Optional fresh start (backs up first): `pnpm reset:content -- --force`.
3. Create local production secrets: `cp .env.example .env.production && chmod 600 .env.production`.
4. Bootstrap server and deploy (use WSL2 on Windows):

```bash
UPLOAD_ENV=1 SETUP_SERVER=1 pnpm deploy:vps
```

Subsequent releases require only:

```bash
pnpm deploy:vps
```

> Existing Node.js 20 servers must run the one-time Node 24 migration in [Release safety](docs/release-safety.md) before deploying.

## Documentation

| Guide | Scope |
| --- | --- |
| [docs/customization.md](docs/customization.md) | Rebranding, typography, content catalogs, MDX blocks, and backups |
| [docs/deployment.md](docs/deployment.md) | VPS release pipeline, `deploy.env`, secrets, and Caddy rules |
| [docs/operations.md](docs/operations.md) | Runtime topology, health checks, UptimeRobot, incident triage, recovery |
| [docs/release-safety.md](docs/release-safety.md) | CI release gate, artifact isolation, security headers, Node 24 migration |
| [docs/icp-filing-display-requirements.md](docs/icp-filing-display-requirements.md) | Mainland China ICP footer display rules and official references |
| [scripts/README.md](scripts/README.md) | Complete script catalog and call graph |
| [AGENTS.md](AGENTS.md) | AI coding agent architecture map, Tailwind 3.3 caveats, and repo invariants |
