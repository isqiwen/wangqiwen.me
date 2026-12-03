# Scripts Reference

Scripts are organized by responsibility under `scripts/dev/`, `scripts/content/`, and `scripts/vps/`.

## Call Graph

```mermaid
flowchart TD
  subgraph Dev["Local Setup (scripts/dev/)"]
    Setup["setup.sh / setup.ps1"] --> Fonts["init-fonts.mjs (postinstall)"]
  end

  subgraph Content["Content & Build (scripts/content/)"]
    New["new-post.ts"] --> Utils["utils/shared & utils/server\n(single source of rules)"]
    Sync["sync-posts.ts"] --> Utils
    Lint["lint-posts.ts"] --> Utils
    Links["check-external-links.ts"] --> Utils
    BuildSite["build-site.cjs"] --> Sync
    Backup["backup.cjs"]
    Reset["reset.cjs"] --> Backup
  end

  subgraph VPS["VPS Deployment (scripts/vps/)"]
    Deploy["deploy.sh (pnpm deploy:vps)"] --> BuildArt["build-artifact.sh"]
    BuildArt --> BuildSite
    BuildArt --> Assemble["assemble-artifact.cjs"]
    Deploy --> Provision["provision.sh (remote)"]
    Provision --> Runtime["install-runtime.sh"]
    Provision --> Release["install-release.sh"]
    Provision --> Caddy["configure-caddy.sh"]
    Runtime --> NodeMajor["check-node-major.sh"]
    Release --> NodeMajor
  end
```

## Development (`scripts/dev/`)

| Script | Invocation | Purpose |
| --- | --- | --- |
| `dev/setup.sh` | `bash scripts/dev/setup.sh` | Prepare a local macOS/Linux checkout |
| `dev/setup.ps1` | `pwsh ./scripts/dev/setup.ps1` | Prepare a local Windows PowerShell checkout |
| `dev/init-fonts.mjs` | Automatic (`postinstall`) | Copy `Inter (opsz)`, `Literata (opsz)`, `IBM Plex Mono`, and OG `.woff` fonts into `public/fonts/` |

## Content & Build (`scripts/content/`)

TypeScript content scripts are thin `tsx` wrappers — edit parsing, validation, and sync rules in `utils/shared/post-metadata.ts`, `utils/server/post-files.ts`, and `utils/server/sync-posts.ts`.

| Script | Invocation | Purpose |
| --- | --- | --- |
| `content/new-post.ts` | `pnpm new:post` | Scaffold a draft post and sync metadata |
| `content/sync-posts.ts` | `pnpm sync:posts` | Normalize metadata and rebuild `posts/manifest.json` (`--check`, `--published-only`) |
| `content/lint-posts.ts` | `pnpm lint:posts` | Validate post metadata, headings, media, links, and academic cross-refs |
| `content/build-site.cjs` | `pnpm build` | Build production Next.js standalone output with published-only post registry |
| `content/check-external-links.ts` | `pnpm check:external-links` | Audit external URLs referenced in posts (weekly workflow; non-blocking) |
| `content/backup.cjs` | `pnpm backup:content` | Back up `content/`, `posts/manifest.json`, `public/images/`, and `site.config.js` |
| `content/reset.cjs` | `pnpm reset:content -- --force` | Take a backup, clear posts and post images, keep site avatars, reset manifest |

## VPS Deployment (`scripts/vps/`)

Defaults live in [deploy.env](../deploy.env); environment variables override single runs.

| Script | Run Directly? | Purpose |
| --- | --- | --- |
| `vps/deploy.sh` | Yes (`pnpm deploy:vps`) | Orchestrate local gate, Linux/Docker build, upload, remote provision, health check, and cleanup |
| `vps/build-artifact.sh` | Rarely | Build standalone tarball in an isolated temp workspace (published posts only) |
| `vps/assemble-artifact.cjs` | Rarely (smoke tests) | Assemble minimal runtime bundle and enforce symlink & file-inclusion boundaries |
| `vps/provision.sh` | No (remote) | Coordinate runtime install, release install, and scoped Caddy config on the VPS |
| `vps/install-runtime.sh` | No (remote) | Install Node.js 24, pnpm, `nextjs` user, and Caddy (only if absent) on Ubuntu |
| `vps/install-release.sh` | No (remote) | Verify Node major, atomic swap, write systemd unit, restart, health-check, auto-rollback on failure |
| `vps/check-node-major.sh` | No (remote) | Assert `/usr/bin/node` matches expected major version |
| `vps/configure-caddy.sh` | No (remote) | Append missing app Caddy blocks or prompt on conflicting standalone block; validate before graceful reload |

## Common Deployment Invocations

| Task | Command |
| --- | --- |
| Day-to-day release | `pnpm deploy:vps` |
| First-time server bootstrap + upload secrets | `UPLOAD_ENV=1 SETUP_SERVER=1 pnpm deploy:vps` |
| Upload updated `.env.production` only | `UPLOAD_ENV=1 pnpm deploy:vps` |
