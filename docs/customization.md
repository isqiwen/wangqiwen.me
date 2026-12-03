# Customization & Authoring Guide

Turn this repository into your own personal publishing site or extend its content system.

## Setup Flow

```mermaid
flowchart LR
  S1["1. Backup / Reset\npnpm backup:content"] --> S2["2. Rebrand\nsite.config.js"]
  S2 --> S3["3. Brand Assets\napp/icon.png + avatars"]
  S3 --> S4["4. Optional Env\n.env.local"]
  S4 --> S5["5. Author Content\npnpm new:post"]
  S5 --> S6["6. Verify\npnpm check + build"]
```

## 1. Backup & Reset

| Action | Command | Effect |
| --- | --- | --- |
| Snapshot content | `pnpm backup:content` | Archives `content/`, `posts/manifest.json`, `public/images/`, and `site.config.js` |
| Start blank | `pnpm reset:content -- --force` | Takes a backup first, clears `content/posts/<year>` and post images, keeps site avatars, resets `posts/manifest.json` |

## 2. Site Configuration (`site.config.js`)

| Section | Controls |
| --- | --- |
| `site.*` | Language, site name, title, canonical domain/URL, meta description |
| `author.*` | Display name, tagline, location, email, avatar paths |
| `social.*` | Primary social profile (`X`) and `GitHub` links |
| `navigation.*` | Top header links (`Series`, `Topics`, `About`) and `Follow` label |
| `footer.*` | `RSS` / `Source` labels and optional `icpRegistration` (see [ICP guide](icp-filing-display-requirements.md)) |
| `about.*` | `paco.me`-style `/about` intro, `Projects` list, and `Now` copy |
| `opengraph.*` | Profile highlight lines rendered on `/about/opengraph-image` |

## 3. Visual System & Brand Assets

| Asset / Token | Location | Current Baseline |
| --- | --- | --- |
| Paper / Ink palette | `styles/custom.css` | Light `#FAF9F5` / `#141413` · Dark `#141413` / `#FAF9F5` · Rules `#DEDCD1` |
| Typography | `scripts/dev/init-fonts.mjs` | `Inter (opsz)` UI · `Literata (opsz)` article prose · `IBM Plex Mono` code & numbers |
| Favicon | `app/icon.png` | 512×512 PNG rendered by Next.js metadata convention |
| Avatars | `public/images/avatar.png`, `avatar-muted.png` | Preserved across `reset:content`; used in OG cards |
| Article images | `public/images/<post-id>/` | Publicly served; never place confidential files here |

## 4. Environment Variables

No `.env` file is required for local development (view counts fall back to memory).

```bash
cp .env.example .env.local
```

| Variable | Required | Behavior |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | Optional | Upstash Redis REST endpoint for view counts |
| `UPSTASH_REDIS_REST_TOKEN` | Optional | Upstash Redis REST token |
| `UPSTASH_REDIS_FORCE_REMOTE` | Optional | Set `1` to hit remote Redis during `pnpm dev` |

## 5. Content & MDX Components

Create a draft, preview under `pnpm dev`, flip `"status": "published"`, then sync:

```bash
pnpm new:post --id my-first-post --title "My First Post" --description "A short summary."
pnpm sync:posts
```

| Catalog / Registry | File | Purpose |
| --- | --- | --- |
| Series catalog | `content/series.json` | Multi-part series definitions and reading order |
| Topic catalog | `content/topics.json` | Allowed article topic tags |
| MDX component map | `mdx-components.ts` | Global components available inside `article.mdx` |

| MDX Category | Key Components |
| --- | --- |
| Prose & UI | `Snippet`, `Diff`, `TerminalBlock`, `Callout`, `Steps`, `Tabs`, `Compare`, `Timeline`, `Accordion`, `KeyValueList`, `FileTree`, `Table` |
| Media & Embeds | `Image`, `Figure`, `Caption`, `Gallery`, `MultiPanelFigure`, `VideoPlayer`, `AudioPlayer`, `YouTube`, `Tweet` |
| Charts & Diagrams | `Chart`, `CandleChart`, `BacktestChart`, `RooflineChart`, `TimelineTrace`, `MemoryLayout`, `OrderBookDepth`, `ScatterPlot`, `Histogram`, `BoxPlot`, `Heatmap`, `ConfusionMatrix`, `MermaidDiagram`, `ArchitectureDiagram`, `DecisionTree` |
| Academic & Math | `InlineMath`, `MathBlock`, `EquationGroup`, `AutoEquationRef`, `CrossReference`, `Definition`, `TheoremBlock`, `ProofBlock`, `DerivationBlock`, `Algorithm`, `Citation`, `Bibliography`, `PaperCard`, `SourceExcerpt`, `EvidenceChain`, `ExperimentSetup`, `Stats`, `MetricTable`, `AblationTable`, `LeaderboardTable`, `RegressionTable`, `ReconciliationTable` |

## 6. Pre-Deploy Verification

```bash
pnpm check
pnpm test
pnpm audit --prod --audit-level high --registry=https://registry.npmjs.org
pnpm build
```

For production health monitoring and backups, see [operations.md](operations.md).
