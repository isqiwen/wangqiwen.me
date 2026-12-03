# Operations Runbook

Production operations, monitoring, incident triage, and recovery for `wangqiwen.me`. For releasing changes, see [deployment.md](deployment.md).

## Runtime Topology

```mermaid
flowchart LR
  User["Visitor / Monitor"] -- "HTTPS :443\n(HTTP :80 -> redirect)" --> Caddy["Caddy\n/etc/caddy/Caddyfile\n(no HTML cache)"]
  Caddy -- "reverse_proxy" --> App["Next.js Standalone\n127.0.0.1:3000\nwangqiwen-me.service (user: nextjs)"]
  App -- "pre-rendered HTML / feeds / OG\nCache-Control: s-maxage=31536000" --> User
  App -. "async /api/view · /api/posts/views\n(2s timeout, non-blocking)" .-> Redis["Upstash Redis\n(optional)"]
```

| Item | Value |
| --- | --- |
| App directory | `/srv/nextjs/wangqiwen-me` |
| Rollback directory | `/srv/nextjs/.wangqiwen-me.rollback` |
| Service & user | `wangqiwen-me.service` · `nextjs` |
| Internal listener | `127.0.0.1:3000` (localhost only) |
| Public proxy | Caddy (`80/tcp`, `443/tcp`) · `/etc/caddy/Caddyfile` |
| Production secrets | `/srv/nextjs/wangqiwen-me/.env.local` (`nextjs:nextjs`, `0600`) |

> Pages are pre-rendered at build time with `Cache-Control: s-maxage=31536000`. Caddy does not cache HTML, so deploys go live immediately. If a CDN is ever added in front, purge HTML on every deploy.

## Incident Triage

```mermaid
flowchart TD
  Alert["Public HTTPS check fails"] --> Local["SSH -> curl -s http://127.0.0.1:3000/api/health"]
  Local --> LOK{"Localhost 200?"}
  LOK -- "No" --> AppFix["App / Env / systemd issue\nsystemctl status + journalctl -u wangqiwen-me"]
  LOK -- "Yes" --> EdgeFix["Proxy / Network issue\nCheck Caddy, DNS, TLS cert, firewall"]
  AppFix --> Degraded{"Returned 200\nwith status: degraded?"}
  Degraded -- "Yes" --> RedisNote["Pages still serve normally;\ninvestigate Upstash Redis (do NOT rollback)"]
```

## Health Endpoint (`/api/health`)

| `status` | `views` | HTTP | Meaning & Action |
| --- | --- | --- | --- |
| `ok` | `ok` | `200` | App and Redis healthy |
| `ok` | `disabled` | `200` | No Redis env set; site runs without view counts |
| `degraded` | `unavailable` | `200` | Redis timed out (> 2s); pages still serve normally (do not roll back) |

## External Monitoring & Search Discovery

| Service | Target / Settings |
| --- | --- |
| Public discovery | `https://wangqiwen.me/sitemap.xml` · `https://wangqiwen.me/robots.txt` |
| Google Search Console | Verify domain property, submit `https://wangqiwen.me/sitemap.xml`, inspect Pages report |
| UptimeRobot (`HTTP(s)`) | URL `https://wangqiwen.me/api/health` · Interval `5 min` · Timeout `10 s` · `IPv4 / IPv6 (IPv4 Priority)` · Follow redirects `On` · Up codes `2xx` only (remove `3xx`) · Auth `None` |
| UptimeRobot alerts | Assign email contact with both `Down` & `Up` enabled; add optional keyword monitor `"status":"ok"` to alert on Redis degradation |

## Service & Secret Commands

| Task | Command |
| --- | --- |
| Check app status & logs | `sudo systemctl status wangqiwen-me` · `sudo journalctl -u wangqiwen-me -n 100 --no-pager` |
| Restart & follow app logs | `sudo systemctl restart wangqiwen-me` · `sudo journalctl -u wangqiwen-me -f` |
| Validate & reload Caddy | `sudo caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy` |
| Inspect Caddy status & logs | `sudo systemctl status caddy` · `sudo journalctl -u caddy -n 100 --no-pager` |
| Lock down VPS secrets | `sudo chown nextjs:nextjs /srv/nextjs/wangqiwen-me/.env.local && sudo chmod 600 /srv/nextjs/wangqiwen-me/.env.local` |
| Update VPS secrets | `UPLOAD_ENV=1 pnpm deploy:vps` (normal `pnpm deploy:vps` preserves existing `.env.local`) |

> Concurrent deploys are blocked automatically by an exclusive `flock` lock (`${SERVICE_HOME}/shared/${APP_NAME}.deploy.lock`). Failed restarts or health checks automatically restore `/srv/nextjs/.wangqiwen-me.rollback`.

## Backup & Restore

```mermaid
flowchart LR
  B1["pnpm backup:content"] --> Archive["Saved snapshot:\ncontent/ · posts/manifest.json\npublic/images/ · site.config.js"]
  Archive --> R1["Copy files back into repo"]
  R1 --> R2["pnpm sync:posts"]
  R2 --> R3["pnpm build"]
  R3 --> R4["pnpm deploy:vps"]
```
