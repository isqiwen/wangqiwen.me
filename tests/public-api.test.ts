import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after, before } from "node:test";
import { NextRequest } from "next/server";
import { GET as getHealth } from "@/app/api/health/route";
import { GET as getPostViews } from "@/app/api/posts/views/route";
import { GET as getView, POST as postView } from "@/app/api/view/route";
import { getPosts } from "@/utils/server/posts";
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
      tags: ["Quantitative Research", "Trading Systems"],
      readingTimeMinutes: 6,
      series: "futures-quant-stack",
      seriesOrder: 1,
      path: "/2026/pit-futures-warehouse",
    },
  ],
};

let fixtureDir = "";
let previousManifestEnv: string | undefined;

before(async () => {
  fixtureDir = await mkdtemp(join(tmpdir(), "wangqiwen-public-api-"));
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

// Each caller gets its own rate-limit bucket.
function request(
  path: string,
  ip: string,
  options: { method?: string; headers?: Record<string, string> } = {}
) {
  return new NextRequest(`http://127.0.0.1${path}`, {
    method: options.method ?? "GET",
    headers: { "x-forwarded-for": ip, ...options.headers },
  });
}

test("a visit is recorded once via POST and GET remains read-only", async () => {
  const [post] = await getPosts();
  const ip = "203.0.113.10";

  // GET with incr=1 must never mutate the view counter.
  const before = await getView(request(`/api/view?id=${post.id}&incr=1`, ip));
  assert.equal(before.status, 200);
  const initialCount = ((await before.json()) as { views: number }).views;

  const first = await postView(
    request(`/api/view?id=${post.id}`, ip, { method: "POST" })
  );
  assert.equal(first.status, 200);
  assert.equal(first.headers.get("cache-control"), "no-store");
  const { views } = (await first.json()) as { id: string; views: number };
  assert.equal(views, initialCount + 1);

  // Reloading the page within the window does not count again.
  const reload = await postView(
    request(`/api/view?id=${post.id}`, ip, { method: "POST" })
  );
  assert.deepEqual(await reload.json(), { id: post.id, views });

  const read = await getView(request(`/api/view?id=${post.id}`, ip));
  assert.deepEqual(await read.json(), { id: post.id, views });

  // Another reader does count.
  const other = await postView(
    request(`/api/view?id=${post.id}`, "203.0.113.11", { method: "POST" })
  );
  assert.deepEqual(await other.json(), { id: post.id, views: views + 1 });

  // Cross-site POSTs are rejected.
  const crossSite = await postView(
    request(`/api/view?id=${post.id}`, "203.0.113.12", {
      method: "POST",
      headers: { "sec-fetch-site": "cross-site" },
    })
  );
  assert.equal(crossSite.status, 403);
});

test("rejects malformed and unknown post ids", async () => {
  for (const query of ["", "?id=", "?id=Not_A_Slug", "?id=no-such-post"]) {
    const response = await getView(
      request(`/api/view${query}`, "203.0.113.20")
    );
    assert.equal(response.status, 400, query);
    assert.ok(((await response.json()) as { error?: unknown }).error, query);
  }
});

test("limits how often one address may ask for a count", async () => {
  const [post] = await getPosts();
  const ip = "203.0.113.30";
  let status = 200;

  for (let attempt = 0; attempt < 121 && status === 200; attempt += 1) {
    status = (await getView(request(`/api/view?id=${post.id}`, ip))).status;
  }

  assert.equal(status, 429);
});

test("answers list counts for published posts only", async () => {
  const [post] = await getPosts();
  const ip = "203.0.113.40";

  const response = await getPostViews(
    request(`/api/posts/views?ids=${post.id},no-such-post,Not_A_Slug`, ip)
  );
  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys((await response.json()) as object), [post.id]);

  assert.deepEqual(
    await (await getPostViews(request("/api/posts/views", ip))).json(),
    {}
  );
  const tooMany = Array.from({ length: 101 }, (_, index) => `post-${index}`);
  assert.equal(
    (await getPostViews(request(`/api/posts/views?ids=${tooMany}`, ip))).status,
    400
  );
});

test("health answers 200 with the state of the optional store", async () => {
  const response = await getHealth();
  const body = (await response.json()) as { status: string; views: string };

  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.equal(body.views, "ok");
});
