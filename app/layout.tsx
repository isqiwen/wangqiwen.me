import "@/styles/globals.css";
import { preload } from "react-dom";
import { themeEffect } from "./themes/theme-effect";
import { Header } from "./header";
import { Footer } from "./footer";
import ProgressBar from "./progress-bar";
import { siteConfig } from "@/utils/site-config";

export const metadata = {
  title: {
    default: siteConfig.site.title,
    template: `%s · ${siteConfig.site.name}`,
  },
  description: siteConfig.site.description,
  alternates: {
    types: {
      "application/atom+xml": "/atom",
    },
  },
  openGraph: {
    title: siteConfig.site.title,
    description: siteConfig.site.description,
    url: siteConfig.site.url,
    siteName: siteConfig.site.title,
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    site: `@${siteConfig.social.primary.handle}`,
    creator: `@${siteConfig.social.primary.handle}`,
  },
  metadataBase: new URL(siteConfig.site.url),
};

export const viewport = {
  themeColor: "transparent",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The interface font is needed for the first paint of every page. Without a
  // hint the browser finds it only after it has parsed the stylesheet.
  preload("/fonts/inter-latin-opsz-normal.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <html lang={siteConfig.site.language} suppressHydrationWarning={true}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(${themeEffect.toString()})();`,
          }}
        />
      </head>

      <body className="flex min-h-screen flex-col overflow-x-clip text-[var(--ink)]">
        <ProgressBar />
        <Header />
        <main className="flex-1 px-4 pt-8 sm:px-6 md:px-12 md:pt-12 xl:px-14">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
