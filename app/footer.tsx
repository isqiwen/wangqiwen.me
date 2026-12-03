import Link from "next/link";
import { A } from "@/components/a";
import { getAuthorName, getFooterContent, siteConfig } from "@/utils/site-config";

export function Footer() {
  const authorName = getAuthorName();
  const footer = getFooterContent();

  return (
    <footer className="mt-14 w-full px-4 pb-10 text-[13px] text-[var(--ink-muted)] sm:px-6 md:px-12 xl:px-14">
      <div className="mx-auto w-full max-w-2xl">
        <div className="flex items-center gap-4 border-t border-[var(--rule)] pt-6 text-center">
          <div className="grow text-left">
            {authorName} (
            <A
              target="_blank"
              rel="noreferrer"
              href={siteConfig.social.primary.url}
            >
              @{siteConfig.social.primary.handle}
            </A>
            )
          </div>
          <div className="flex items-center gap-4">
            <Link href="/atom" prefetch={false} className="editorial-link">
              {footer.rssLabel}
            </Link>
            {siteConfig.project.sourceUrl ? (
              <A
                target="_blank"
                rel="noreferrer"
                href={siteConfig.project.sourceUrl}
              >
                {footer.sourceLabel}
                <span
                  aria-hidden="true"
                  className="ml-0.5 text-[11px] text-[var(--ink-subtle)]"
                >
                  ↗
                </span>
              </A>
            ) : null}
          </div>
        </div>
        {footer.icpRegistration ? (
          <div className="mt-4 text-center">
            <p className="text-[var(--ink-subtle)]">
              <A href={footer.icpRegistration.url}>
                {footer.icpRegistration.label}
              </A>
            </p>
          </div>
        ) : null}
      </div>
    </footer>
  );
}
