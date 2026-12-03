import { Caption } from "../media/caption";
import { CopyCodeButton } from "./copy-code-button";
import { Highlight } from "prism-react-renderer";
import type { Language, PrismTheme } from "prism-react-renderer";
import { Children, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";

export const editorialPrismTheme: PrismTheme = {
  plain: {
    color: "var(--code-text)",
    backgroundColor: "var(--code-bg)",
  },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "var(--code-comment)", fontStyle: "italic" },
    },
    {
      types: ["punctuation", "operator"],
      style: { color: "var(--code-punctuation)" },
    },
    {
      types: ["keyword", "atrule", "selector", "important", "builtin"],
      style: { color: "var(--code-keyword)" },
    },
    {
      types: ["string", "char", "attr-value", "regex", "inserted"],
      style: { color: "var(--code-string)" },
    },
    {
      types: ["number", "boolean", "constant", "symbol", "property"],
      style: { color: "var(--code-number)" },
    },
    {
      types: ["function", "class-name", "tag", "attr-name"],
      style: { color: "var(--code-function)" },
    },
    {
      types: ["deleted"],
      style: { color: "var(--code-deleted)" },
    },
  ],
};

type SnippetProps = {
  children: ReactNode;
  scroll?: boolean;
  caption?: ReactNode;
  className?: string;
  label?: ReactNode;
  language?: Language;
  lineNumbers?: boolean;
};

type ElementWithChildren = { className?: string; children?: ReactNode };

type SnippetComponent = ((props: SnippetProps) => ReactElement) & {
  __snippetComponent?: true;
};

export const Snippet: SnippetComponent = ({
  children,
  scroll = true,
  caption = null,
  className,
  label = null,
  language: languageOverride,
  lineNumbers = false,
}) => {
  const { code: rawCode, className: contentClassName } = extractContent(children);
  const code = trimEmptyLines(rawCode);
  const language = languageOverride ?? getLanguage(contentClassName);
  const containerClass = className ?? "my-6";

  return (
    <div className={containerClass}>
      {label != null ? (
        <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          {label}
        </p>
      ) : null}
      <div className="group/snippet relative">
        {code ? <CopyCodeButton code={code} /> : null}
        <Highlight theme={editorialPrismTheme} code={code} language={language}>
          {({ className: highlightClass, style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className={`overflow-x-auto rounded-lg border border-[var(--code-border)] bg-[var(--code-bg)] p-0 text-[13.5px] leading-relaxed text-[var(--code-text)] ${
                scroll ? "overflow-y-hidden" : "whitespace-pre-wrap break-words overflow-hidden"
              } ${highlightClass}`}
              style={style}
            >
              <code className={`block py-3.5 ${scroll ? "min-w-max" : "min-w-0"}`}>
                {tokens.map((line, lineIndex) => {
                  const { className: lineClassName, ...lineProps } = getLineProps({ line });

                  return (
                    <span
                      key={lineIndex}
                      {...lineProps}
                      className={`${lineNumbers ? "flex" : "block"} min-h-5 px-4 ${lineClassName}`}
                    >
                      {lineNumbers ? (
                        <span
                          aria-hidden="true"
                          className="mr-4 w-8 shrink-0 select-none text-right tabular-nums text-[var(--ink-muted)] opacity-60"
                        >
                          {lineIndex + 1}
                        </span>
                      ) : null}
                      <span className={lineNumbers ? "min-w-0 grow" : undefined}>
                        {line.map((token, tokenIndex) => {
                          const tokenProps = getTokenProps({ token });
                          return <span key={tokenIndex} {...tokenProps} />;
                        })}
                      </span>
                    </span>
                  );
                })}
              </code>
            </pre>
          )}
        </Highlight>
      </div>
      {caption != null ? <Caption>{caption}</Caption> : null}
    </div>
  );
};

Snippet.__snippetComponent = true;

function extractContent(children: ReactNode): { code: string; className?: string } {
  if (typeof children === "string") {
    return { code: children, className: undefined };
  }

  if (Array.isArray(children)) {
    const flattened = Children.toArray(children).filter(Boolean);
    if (flattened.length === 1) {
      return extractContent(flattened[0]);
    }
    return {
      code: flattened
        .map(node => (typeof node === "string" ? node : extractContent(node).code))
        .join(""),
      className: undefined,
    };
  }

  if (isValidElement<ElementWithChildren>(children)) {
    const className = children.props?.className;
    const content = extractContent(children.props?.children ?? "").code;
    return { code: content, className };
  }

  return { code: "", className: undefined };
}

function trimEmptyLines(code: string): string {
  const lines = code.split(/\r?\n/);

  while (lines.length && lines[0].trim() === "") {
    lines.shift();
  }

  while (lines.length && lines[lines.length - 1].trim() === "") {
    lines.pop();
  }

  return lines.join("\n");
}

function getLanguage(className?: string): Language {
  if (!className) {
    return "text" as Language;
  }

  const match = className.match(/language-([\w-]+)/);
  if (match?.[1]) {
    return match[1] as Language;
  }

  return "text" as Language;
}
