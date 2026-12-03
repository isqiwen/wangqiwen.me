// One image per published article, rendered at build time. Any other path,
// including a draft or an archived article, is a 404.
export const dynamic = "force-static";
export const dynamicParams = false;
export const runtime = "nodejs";

import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import { join } from "path";
import { getPostByRoute, getPosts } from "@/utils/server/posts";
import { siteConfig } from "@/utils/site-config";

const fontsDir = join(process.cwd(), "public", "fonts");

const inter300 = readFileSync(join(fontsDir, "inter-latin-300-normal.woff"));

const inter500 = readFileSync(join(fontsDir, "inter-latin-500-normal.woff"));

const inter600 = readFileSync(join(fontsDir, "inter-latin-600-normal.woff"));

const ibmPlexMono400 = readFileSync(
  join(fontsDir, "ibm-plex-mono-latin-400-normal.woff")
);

type ArticleImageRouteProps = {
  params: Promise<{ year: string; slug: string }>;
};

export async function generateStaticParams() {
  return (await getPosts()).map(post => ({
    year: post.publishedAt.slice(0, 4),
    slug: post.id,
  }));
}

export async function GET(
  _request: Request,
  { params }: ArticleImageRouteProps
) {
  const { year, slug } = await params;
  const post = await getPostByRoute(year, slug);

  if (!post) {
    return new Response("Not found", { status: 404 });
  }

  return new ImageResponse(
    (
      <div
        tw="flex h-full w-full flex-col bg-[#FAF9F5] text-[#141413] p-12"
        style={font("Inter 300")}
      >
        <header tw="flex w-full text-[34px]">
          <div tw="font-bold" style={font("Inter 600")}>
            {siteConfig.site.name}
          </div>
          <div tw="grow" />
          <div tw="text-[26px] text-[#5E5D59]">{siteConfig.site.domain}</div>
        </header>

        <main tw="flex grow flex-col justify-center">
          <div
            tw="flex text-[24px] text-[#5E5D59]"
            style={font("IBM Plex Mono 400")}
          >
            {post.publishedAt}
          </div>
          <div
            tw="mt-5 flex max-w-[1050px] text-[62px] leading-[1.12] font-medium"
            style={font("Inter 500")}
          >
            {post.title}
          </div>
          <div tw="mt-7 flex max-w-[980px] text-[30px] leading-[1.4] text-[#5E5D59]">
            {post.description}
          </div>
        </main>

        <footer
          tw="flex text-[24px] text-[#5E5D59]"
          style={font("IBM Plex Mono 400")}
        >
          {siteConfig.site.domain}
        </footer>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Inter 300", data: inter300 },
        { name: "Inter 500", data: inter500 },
        { name: "Inter 600", data: inter600 },
        { name: "IBM Plex Mono 400", data: ibmPlexMono400 },
      ],
    }
  );
}

function font(fontFamily: string) {
  return { fontFamily };
}
