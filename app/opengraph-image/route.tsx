// Rendered once at build time: the list changes only with a deployment.
export const dynamic = "force-static";

import { ImageResponse } from "next/og";
import { getPosts } from "@/utils/server/posts";
import { readFileSync } from "fs";
import { join } from "path";
import { siteConfig } from "@/utils/site-config";

const fontsDir = join(process.cwd(), "public", "fonts");

const inter300 = readFileSync(
  join(fontsDir, "inter-latin-300-normal.woff")
);

const inter600 = readFileSync(
  join(fontsDir, "inter-latin-600-normal.woff")
);

const ibmPlexMono400 = readFileSync(
  join(fontsDir, "ibm-plex-mono-latin-400-normal.woff")
);

export async function GET() {
  const posts = (await getPosts()).slice(0, 6);

  return new ImageResponse(
    (
      <div
        tw="flex p-12 h-full w-full bg-[#FAF9F5] text-[#141413] flex-col"
        style={font("Inter 300")}
      >
        <header tw="flex text-[34px] w-full">
          <div tw="font-bold" style={font("Inter 600")}>
            {siteConfig.site.name}
          </div>
          <div tw="grow" />
          <div tw="text-[26px] text-[#5E5D59]">{siteConfig.site.domain}</div>
        </header>

        {posts.length > 0 ? (
          <main tw="flex mt-10 flex-col w-full" style={font("IBM Plex Mono 400")}>
            <div tw="flex w-full text-[24px] text-[#5E5D59] mb-3">
              <div tw="w-24">year</div>
              <div tw="grow">writing</div>
            </div>

            {posts.map((post, i) => (
              <div
                key={post.id}
                tw="flex py-6 text-[26px] border-[#DEDCD1] border-t w-full"
              >
                <div tw="flex text-[#5E5D59] w-24">
                  {posts[i - 1] === undefined ||
                    getYear(post.publishedAt) !==
                      getYear(posts[i - 1].publishedAt)
                    ? getYear(post.publishedAt)
                    : ""}
                </div>
                <div tw="flex grow">{post.title}</div>
              </div>
            ))}
          </main>
        ) : (
          <main tw="flex grow flex-col justify-center">
            <div tw="text-[44px] leading-[1.25] text-[#141413]">
              {siteConfig.author.tagline}
            </div>
            <div tw="mt-6 text-[26px] leading-[1.45] text-[#5E5D59]">
              {siteConfig.site.description}
            </div>
          </main>
        )}
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Inter 300",
          data: inter300,
        },
        {
          name: "Inter 600",
          data: inter600,
        },
        {
          name: "IBM Plex Mono 400",
          data: ibmPlexMono400,
        },
      ],
    }
  );
}

// Extract the calendar year directly from the YYYY-MM-DD date string.
function getYear(publishedAt: string) {
  return publishedAt.slice(0, 4);
}

// lil helper for more succinct styles
function font(fontFamily: string) {
  return { fontFamily };
}
