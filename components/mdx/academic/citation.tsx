import type { ReactNode } from "react";
import { mdxMutedTextClass } from "../surface";

type CitationProps = {
  refId?: string;
  label?: string;
  href?: string;
  className?: string;
};

type BibliographyProps = {
  title?: string;
  children: ReactNode;
  note?: ReactNode;
  className?: string;
};

type BibliographyLink = {
  label: string;
  href: string;
};

type BibliographyItemProps = {
  id: string;
  label?: string;
  title: string;
  authors?: string | string[];
  venue?: string;
  year?: string | number;
  note?: ReactNode;
  links?: BibliographyLink[];
};

function asList(value?: string | string[]) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

export function Citation({
  refId,
  label,
  href,
  className = "",
}: CitationProps) {
  const target = href || (refId ? `#ref-${refId}` : undefined);
  const text = label?.trim() || (refId ? `[${refId}]` : "[ref]");

  if (!target) {
    return <span className={className}>{text}</span>;
  }

  return (
    <a
      href={target}
      className={`align-super text-xs font-medium text-[var(--ink-strong)] underline decoration-[var(--link-underline)] underline-offset-4 transition hover:decoration-[var(--ink-strong)] ${className}`.trim()}
    >
      {text}
    </a>
  );
}

export function Bibliography({
  title = "References",
  children,
  note,
  className = "",
}: BibliographyProps) {
  return (
    <section
      className={`mt-12 border-t border-[var(--rule)] pt-7 ${className}`.trim()}
      aria-label={title}
    >
      <div>
        <h3 className="text-xl font-semibold text-[var(--ink-strong)]">
          {title}
        </h3>
        {note ? (
          <p className={`mt-2 max-w-2xl ${mdxMutedTextClass}`}>{note}</p>
        ) : null}
      </div>

      <ol className="mt-5 space-y-5">{children}</ol>
    </section>
  );
}

export function BibliographyItem({
  id,
  label,
  title,
  authors,
  venue,
  year,
  note,
  links = [],
}: BibliographyItemProps) {
  const authorList = asList(authors);
  const metadata = [authorList.join(", "), venue, year]
    .filter(Boolean)
    .join(" · ");
  return (
    <li id={`ref-${id}`} className="scroll-mt-40">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3">
        <span className="font-mono text-sm leading-6 tabular-nums text-[var(--ink-muted)]">
          {label || id}
        </span>
        <div className="min-w-0">
          <p className="font-medium leading-6 text-[var(--ink-strong)]">
            {title}
          </p>
          {metadata ? (
            <p className={`mt-1 ${mdxMutedTextClass}`}>{metadata}</p>
          ) : null}
          {note ? (
            <div className="mt-2 text-sm leading-7 text-[var(--ink)]">
              {note}
            </div>
          ) : null}
          {links.length ? (
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
              {links.map(link => (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[var(--ink-strong)] underline decoration-[var(--link-underline)] underline-offset-4 transition hover:decoration-[var(--ink-strong)]"
                >
                  {link.label}
                </a>
              ))}
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}
