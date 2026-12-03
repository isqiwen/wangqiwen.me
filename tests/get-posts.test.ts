import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after, before } from "node:test";
import { getPostById, getPostByRoute, getPosts } from "@/utils/server/posts";
import type { PostManifest } from "@/utils/shared/post-manifest";

const FIXTURE_MANIFEST: PostManifest = {
  posts: [
    {
      id: "roofline-and-simnpu",
      title: "Roofline Bounds and SimNPU Verification",
      description: "Modeling HBM-SRAM bandwidth and DMA overlap in C++20.",
      summary: "",
      publishedAt: "2026-08-05",
      updatedAt: null,
      status: "published",
      tags: ["Heterogeneous Computing", "AI Runtime"],
      readingTimeMinutes: 8,
      series: "heterogeneous-ai-runtime",
      seriesOrder: 1,
      path: "/2026/roofline-and-simnpu",
    },
    {
      id: "pit-futures-warehouse",
      title: "Point-in-Time Futures Data Warehouses",
      description: "Eliminating look-ahead bias across contract rolls.",
      summary: "Immutable PIT datasets for futures research.",
      publishedAt: "2026-07-01",
      updatedAt: null,
      status: "published",
      tags: ["Quantitative Research", "Trading Systems"],
      readingTimeMinutes: 6,
      series: "futures-quant-stack",
      seriesOrder: 1,
      path: "/2026/pit-futures-warehouse",
    },
    {
      id: "draft-kernel-notes",
      title: "GEMM Double Buffering Notes",
      description: "Work-in-progress kernel measurements.",
      summary: "",
      publishedAt: "2026-09-01",
      updatedAt: null,
      status: "draft",
      tags: ["Kernels & Compilers"],
      readingTimeMinutes: 4,
      series: null,
      seriesOrder: null,
      path: "/2026/draft-kernel-notes",
    },
    {
      id: "archived-note",
      title: "Retired Note",
      description: "Archived article that must never be listed.",
      summary: "",
      publishedAt: "2025-01-01",
      updatedAt: null,
      status: "archived",
      tags: [],
      readingTimeMinutes: 1,
      series: null,
      seriesOrder: null,
      path: "/2025/archived-note",
    },
  ],
};

let fixtureDir = "";
let previousManifestEnv: string | undefined;

before(async () => {
  fixtureDir = await mkdtemp(join(tmpdir(), "wangqiwen-get-posts-"));
  const manifestFile = join(fixtureDir, "manifest.json");
  await writeFile(manifestFile, JSON.stringify(FIXTURE_MANIFEST, null, 2));
  previousManifestEnv = process.env.POSTS_MANIFEST_PATH;
  process.env.POSTS_MANIFEST_PATH = manifestFile;
});

after(async () => {
  if (previousManifestEnv === undefined) {
    delete process.env.POSTS_MANIFEST_PATH;
  } else {
    process.env.POSTS_MANIFEST_PATH = previousManifestEnv;
  }
  await rm(fixtureDir, { force: true, recursive: true });
});

test("lists published posts newest first and adds drafts only on request", async () => {
  const posts = await getPosts();
  assert.deepEqual(
    posts.map(post => post.id),
    ["roofline-and-simnpu", "pit-futures-warehouse"]
  );
  assert.deepEqual(
    posts.map(post => post.publishedAt),
    [...posts.map(post => post.publishedAt)].sort().reverse()
  );

  const withDrafts = await getPosts({ includeDrafts: true });
  assert.equal(withDrafts.length, 3);
  assert.equal(
    withDrafts.some(post => post.status === "archived"),
    false
  );
});

test("a post is rendered from the manifest alone, without view counts", async () => {
  const [first] = await getPosts();

  assert.match(first.date, /^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
  assert.equal(
    first.summary,
    "Modeling HBM-SRAM bandwidth and DMA overlap in C++20."
  );
  assert.equal("views" in first, false);
  assert.equal("path" in first, false);
});

test("finds a post only at its own year and only when it may be shown", async () => {
  assert.equal(
    (await getPostByRoute("2026", "roofline-and-simnpu"))?.id,
    "roofline-and-simnpu"
  );
  assert.equal(await getPostByRoute("1999", "roofline-and-simnpu"), null);
  assert.equal(await getPostByRoute("20xx", "roofline-and-simnpu"), null);
  assert.equal(await getPostById("no-such-post"), null);
  assert.equal(await getPostById("draft-kernel-notes"), null);
  assert.equal(
    (await getPostById("draft-kernel-notes", { includeDrafts: true }))?.id,
    "draft-kernel-notes"
  );
  assert.equal(
    await getPostById("archived-note", { includeDrafts: true }),
    null
  );
});
