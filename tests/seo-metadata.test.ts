import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after, before } from "node:test";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getSiteUrl } from "@/utils/site-config";
import type { PostManifest } from "@/utils/shared/post-manifest";

const FIXTURE_MANIFEST: PostManifest = {
  posts: [
    {
      id: "pit-futures-warehouse",
      title: "Point-in-Time Futures Data Warehouses",
      description: "Eliminating look-ahead bias across contract rolls.",
      summary: "Immutable PIT datasets for futures research.",
      publishedAt: "2026-08-05",
      updatedAt: null,
      status: "published",
      tags: ["Quantitative Research", "Systems & C++"],
      readingTimeMinutes: 6,
      series: "futures-quant-stack",
      seriesOrder: 1,
      path: "/2026/pit-futures-warehouse",
    },
    {
      id: "private-draft",
      title: "Private Draft",
      description: "Must never appear in sitemap.",
      summary: "",
      publishedAt: "2026-09-01",
      updatedAt: null,
      status: "draft",
      tags: ["AI Runtime"],
      readingTimeMinutes: 3,
      series: null,
      seriesOrder: null,
      path: "/2026/private-draft",
    },
  ],
};

let fixtureDir = "";
let previousManifestEnv: string | undefined;

before(async () => {
  fixtureDir = await mkdtemp(join(tmpdir(), "wangqiwen-seo-"));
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

test("robots blocks non-public routes and advertises the sitemap", () => {
  const metadata = robots();

  assert.deepEqual(metadata.rules, {
    userAgent: "*",
    allow: "/",
    disallow: ["/api/"],
  });
  assert.equal(metadata.sitemap, getSiteUrl("/sitemap.xml"));
});

test("sitemap includes public pages and published posts only", async () => {
  const entries = await sitemap();
  const urls = entries.map(entry => entry.url);

  assert.ok(urls.includes(getSiteUrl("/")));
  assert.ok(urls.includes(getSiteUrl("/about")));
  assert.ok(urls.includes(getSiteUrl("/topics")));
  assert.ok(urls.includes(getSiteUrl("/topics/quantitative-research")));
  assert.ok(urls.includes(getSiteUrl("/topics/systems-and-cpp")));
  assert.ok(urls.includes(getSiteUrl("/series")));
  assert.ok(urls.includes(getSiteUrl("/series/futures-quant-stack")));
  assert.ok(urls.includes(getSiteUrl("/2026/pit-futures-warehouse")));
  assert.equal(urls.includes(getSiteUrl("/2026/private-draft")), false);
  assert.equal(urls.includes(getSiteUrl("/topics/ai-runtime")), false);
  assert.ok(
    urls.every(url => !url.includes("/editor") && !url.includes("/api/"))
  );
});
