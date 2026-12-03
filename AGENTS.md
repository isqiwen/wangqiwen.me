# AGENTS.md

Repository operating guide for AI coding agents working on `wangqiwen.me`.

## Architecture Map

```mermaid
flowchart LR
  Content["content/posts/**/*.mdx\ncontent/series.json · topics.json"] --> Sync["utils/server/sync-posts.ts"]
  Sync --> Manifest["posts/manifest.json"]
  Config["site.config.js\nutils/site-config.ts"] --> App["app/ (Next.js 15 App Router)"]
  Manifest --> App
  MDX["mdx-components.ts\ncomponents/mdx/**"] --> App
  Styles["styles/custom.css\ntailwind.config.js"] --> App
  VPS["scripts/vps/*.sh\n+ assemble-artifact.cjs"] --> Runtime["Ubuntu VPS\nsystemd + Caddy"]
```

| Path | Responsibility |
| --- | --- |
| `app/` | Routes: `/` (chronological index), `/about` (`paco.me` structure), `/[year]/[slug]` (Anthropic 3-column article), `/series`, `/topics`, `/api/*`, OG routes |
| `components/mdx/` | Custom MDX blocks (`prose/`, `media/`, `charts/`, `academic/`) registered in `mdx-components.ts` |
| `content/` | Single source of truth for articles (`posts/<year>/<id>/article.mdx`), `series.json`, `topics.json` |
| `utils/` | Shared parsing/validation (`shared/`) and server post/view/sync logic (`server/`) — modify rules here, not in thin CLI wrappers |
| `scripts/` | `dev/` setup & font sync, `content/` CLI wrappers, `vps/` build/deploy/provision scripts |
| `tests/` | Unit tests (`tests/*.test.ts`), smoke tests (`tests/smoke/`), Bats deployment tests (`tests/vps/*.bats`) |

## Visual & Typography Baseline

| Surface / Token | Standard |
| --- | --- |
| Palette (`styles/custom.css`) | Light `--paper: #faf9f5`, `--ink-strong: #141413`, `--ink-muted: #5e5d59`, `--rule: #dedcd1`, `--pill-bg: #f5f4ec`, `--pill-border: #eceae0` · Dark `--paper: #141413`, `--ink-strong: #faf9f5` |
| Fonts (`scripts/dev/init-fonts.mjs`) | `Inter (opsz)` UI & headings · `Literata (opsz)` article prose & italic accents · `IBM Plex Mono` numbers, years & code |
| Layout alignment | Sticky full-width header (`md:h-20`), full-width portaled TOC bar (`h-14`, `md:top-20`, `500ms` accordion), `<main>` & `<article>` share `px-4 sm:px-6 md:px-12 xl:px-14` |
| Page templates | `/` pure year-grouped list · `/about` `paco.me` 4-section layout · `/[year]/[slug]` symmetric 3-column (`16.75rem / 40rem / 16.75rem`) with no subtitle |

## Tailwind CSS 3.3 Gotchas

This repository runs **Tailwind CSS `3.3.1`**. Always verify arbitrary utilities via `npx tailwindcss -i styles/custom.css` when adding new patterns.

| Unsupported / Broken in 3.3 | Use Instead |
| --- | --- |
| `text-balance` / `text-pretty` | `[text-wrap:balance]` / `[text-wrap:pretty]` or raw CSS in `styles/custom.css` |
| `min-w-8` / numeric `min-w-*` | `min-w-[2rem]` (numeric `min-w-*` landed in Tailwind 3.4) |
| `bg-[var(--paper)]/95` or `text-[var(--ink-muted)]/60` | Dedicated translucent CSS var (e.g. `--paper-translucent`) or separate `opacity-*` utility (3.3 silently drops `/opacity` on CSS variables) |
| Fixed bars inside transformed ancestors | Render via `createPortal(..., document.body)` and avoid `transform` on `<article>` |

## Content & Security Invariants

| Rule | Detail |
| --- | --- |
| Editorial scope & language | All published essays are written in **English**, focusing on quantitative research / trading systems and heterogeneous computing / AI runtimes |
| Metadata sync | Always run `pnpm sync:posts` after editing post frontmatter, `series.json`, or `topics.json` |
| Draft / archived isolation | Only `pnpm dev` previews drafts; production builds, manifests, feeds, and OG routes must never expose `draft` or `archived` posts |
| `public/` visibility | Everything in `public/` ships publicly — never place private/confidential media there |
| Secrets | Never commit `.env.local` or `.env.production`; `deploy.env` holds non-secret defaults only |
| Font sync | Update `scripts/dev/init-fonts.mjs` and run `node scripts/dev/init-fonts.mjs` whenever changing `@fontsource*` packages (`public/fonts/` is gitignored) |
| View counts | Never mount `<PostViews>` twice on one page (causes double `POST /api/view`); reposition a single DOM instance with CSS Grid |

## Verification & Workflow Rules

| Change Scope | Required Verification |
| --- | --- |
| Any code, style, or content edit | `pnpm check && pnpm test` |
| Tailwind arbitrary utilities / CSS vars | `npx tailwindcss -i styles/custom.css` grep check to confirm compilation |
| `scripts/vps/*.sh` edits | `for s in scripts/vps/*.sh; do bash -n "$s"; done && bats tests/vps` |
| Pre-release full verification | `pnpm build` + packaged artifact smoke test (see [docs/release-safety.md](docs/release-safety.md)) |

- **Live dev safety:** Do not run `pnpm build` or `rm -rf .next` during iterative UI work if `pnpm dev` is running (clobbers Turbopack dev cache); warn the user to restart `pnpm dev` whenever a build is run.
- **Git & deploy boundary:** Never run `git push` or `pnpm deploy:vps` unless explicitly requested by the user (VPS deployment uses interactive SSH auth and is executed by the operator).
- **Documentation style:** Keep repository docs concise, scannable, and visual — prefer Mermaid diagrams and structured tables over long prose paragraphs.
