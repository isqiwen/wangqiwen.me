# VPS Deployment

Releases are one-directional: build a Linux standalone tarball locally (never run `next build` or `pnpm install` on the VPS), upload to a private remote temp directory, atomically swap, restart systemd, and verify health.

## Release Pipeline

```mermaid
flowchart TD
  Start["pnpm deploy:vps"] --> Gate["Local Gate\nclean git · frozen install · test · check"]
  Gate --> SSH["SSH probe\nsudo check + uname -m"]
  SSH --> Build["Isolated Standalone Build\nLinux native or Docker (--platform matched)"]
  Build --> Upload["Upload to /tmp/deploy-* (0700)\ntarball + scripts (+ .env if UPLOAD_ENV=1)"]
  Upload --> NodeCheck{"VPS Node major\n== artifact major?"}
  NodeCheck -- "No" --> Abort["Refuse install\n(current release untouched)"]
  NodeCheck -- "Yes" --> Swap["Atomic swap into /srv/nextjs/wangqiwen-me\n(preserve .env.local + save rollback)"]
  Swap --> Health{"systemd restart +\nGET 127.0.0.1:3000/api/health"}
  Health -- "200 OK" --> Clean["Delete /tmp workdir"]
  Health -- "Fail" --> Rollback["Auto-restore\n/srv/nextjs/.wangqiwen-me.rollback"]
```

- **Non-Linux hosts (macOS / Windows WSL2):** `build-artifact.sh` detects VPS CPU architecture (`x86_64` → `linux/amd64`, `aarch64`/`arm64` → `linux/arm64`) over SSH and runs the build inside Docker without mutating local `node_modules` or `.next`.
- **Dependency updates:** Commit `package.json` and `pnpm-lock.yaml` together; every `pnpm deploy:vps` builds a fresh standalone artifact.

## Release Commands

| Scenario | Command |
| --- | --- |
| Normal release (keeps VPS `.env.local`, skips Caddy) | `pnpm deploy:vps` |
| First-time server bootstrap + upload secrets | `UPLOAD_ENV=1 SETUP_SERVER=1 pnpm deploy:vps` |
| Update production `.env.local` only during release | `UPLOAD_ENV=1 pnpm deploy:vps` |
| Upload alternate local env file | `UPLOAD_ENV=1 ENV_FILE=.env.staging pnpm deploy:vps` |
| Non-interactive Caddy block replacement | `CADDY_OVERWRITE=1 UPLOAD_ENV=1 SETUP_SERVER=1 pnpm deploy:vps` |
| One-off host or config file override | `DEPLOY_HOST=user@1.2.3.4 pnpm deploy:vps` / `DEPLOY_CONFIG=deploy.staging.env pnpm deploy:vps` |
| Override Corepack npm mirror (bootstrap) | `COREPACK_NPM_REGISTRY=https://registry.npmjs.org pnpm deploy:vps` |

## Configuration (`deploy.env` & Flags)

Tracked non-secret defaults in [deploy.env](../deploy.env) (never put secrets or CPU architecture here):

| Key | Default | Notes |
| --- | --- | --- |
| `DEPLOY_HOST` | `root@wangqiwen.me` | SSH target (`root@` skips `sudo`; non-root requires passwordless `sudo`) |
| `DOMAIN` / `SERVER_ALIASES` | `wangqiwen.me` / `www.wangqiwen.me` | Caddy primary host & redirect alias |
| `APP_NAME` / `SERVICE_USER` | `wangqiwen-me` / `nextjs` | systemd service & unprivileged runtime user |
| `APP_HOST` / `APP_PORT` | `127.0.0.1` / `3000` | Loopback listener behind Caddy |
| `DOCKER_IMAGE` | `node:24-bookworm-slim` | Linux container image for non-Linux builds |
| `CADDY_OVERWRITE` | `ask` | `ask` or `1` during `SETUP_SERVER=1` |

Additional optional flags:

| Flag | Default | Effect |
| --- | --- | --- |
| `UPLOAD_ENV` | `0` | `1` uploads `ENV_FILE` (default `.env.production`) as VPS `.env.local` (`0600`) |
| `SETUP_SERVER` | `0` | `1` runs runtime install + scoped Caddy setup |
| `RUN_SITE_CONFIG` / `INSTALL_CADDY` | `1` / `1` | Set `0` to skip Caddy config or Caddy package installation |
| `CLEAN_REMOTE_ON_EXIT` | `1` | Keep `1` (especially with `UPLOAD_ENV=1`) so remote temp files are purged |
| `KEEP_LOCAL_ARTIFACTS` | `3` | Number of newest local `dist/nextjs-standalone-*.tar.gz` tarballs to retain (`0` keeps all) |

## Privileges & Secrets

| Topic | Requirement |
| --- | --- |
| SSH multiplexing | Script reuses one SSH master connection (password auth prompts once; keys preferred) |
| Non-root deploy user | Verify `ssh <user>@wangqiwen.me 'sudo -n true'`; grant via `/etc/sudoers.d/wangqiwen-me-deploy`: `<user> ALL=(root) NOPASSWD: ALL` |
| Local production env | `cp .env.example .env.production && chmod 600 .env.production` (never commit) |
| VPS runtime env | `/srv/nextjs/wangqiwen-me/.env.local` (preserved automatically across swaps) |
| Optional Redis vars | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (site runs normally without counts if omitted) |
| Package mirror | `.npmrc` uses `https://registry.npmmirror.com/`; `COREPACK_NPM_REGISTRY` defaults to `https://registry.npmmirror.com` |

## Scoped Caddy Rules

Normal releases (`SETUP_SERVER` unset) never touch Caddy. When `SETUP_SERVER=1`:

```mermaid
flowchart LR
  Check{"Caddy installed?"} -- "No" --> Install["Install Caddy\n(unless INSTALL_CADDY=0)"]
  Check -- "Yes" --> Inspect["Inspect /etc/caddy/Caddyfile"]
  Install --> Inspect
  Inspect --> State{"App host blocks?"}
  State -- "Already match" --> Noop["No write / no reload"]
  State -- "Missing" --> Append["Append missing block(s)"]
  State -- "Conflict" --> Ask["Show diff & prompt\n(or CADDY_OVERWRITE=1)"]
  Append --> Valid["caddy validate +\ngraceful reload"]
  Ask --> Valid
```

Expected host blocks (unrelated sites/snippets are never removed):

```caddy
wangqiwen.me {
    reverse_proxy 127.0.0.1:3000
}

www.wangqiwen.me {
    redir https://wangqiwen.me{uri} permanent
}
```

## Verification

```bash
# On the VPS
sudo systemctl status wangqiwen-me
sudo journalctl -u wangqiwen-me -n 100 --no-pager
curl -s http://127.0.0.1:3000/api/health

# From outside
curl -I https://wangqiwen.me
curl -s https://wangqiwen.me/api/health
```

For post-deploy monitoring, troubleshooting, and backup restore, see [operations.md](operations.md).
