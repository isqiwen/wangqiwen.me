import type { ReactNode } from "react";
import { mdxMutedTextClass } from "../surface";

type PaperLink = {
  label: string;
  href: string;
};

type PaperCardProps = {
  title: string;
  authors?: string | string[];
  venue?: string;
  year?: string | number;
  summary?: ReactNode;
  children?: ReactNode;
  tags?: string | string[];
  links?: PaperLink[];
  status?: string;
};

function asList(value?: string | string[]) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

export function PaperCard({
  title,
  authors,
  venue,
  year,
  summary,
  children,
  tags,
  links = [],
  status,
}: PaperCardProps) {
  const authorList = asList(authors);
  const tagList = asList(tags);
  const body = children ?? summary;

  return (
    <aside className="my-8 border-l-2 border-[var(--rule)] pl-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-[var(--ink-strong)]">{title}</p>
          <p className={`mt-2 ${mdxMutedTextClass}`}>
            {authorList.length ? authorList.join(", ") : "Add authors"}
            {venue || year ? " · " : ""}
            {venue ? venue : null}
            {venue && year ? ", " : null}
            {year ? year : null}
          </p>
        </div>

        {status ? (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ink-muted)]">{status}</p>
        ) : null}
      </div>

      {body ? (
        <div className="mt-4 text-sm leading-7 text-[var(--ink)]">{body}</div>
      ) : null}

      {tagList.length ? (
        <p className="mt-5 text-xs uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          Topics: {tagList.join(" · ")}
        </p>
      ) : null}

      {links.length ? (
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
          {links.map(link => (
            <a
              key={`${link.label}-${link.href}`}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-[var(--ink)] underline decoration-[var(--link-underline)] underline-offset-4 transition hover:text-[var(--ink-strong)]"
            >
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
    </aside>
  );
}
