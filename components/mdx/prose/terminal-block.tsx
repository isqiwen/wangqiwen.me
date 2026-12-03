import {
  mdxMutedTextClass,
} from "../surface";

type TerminalLine = {
  text: string;
  tone?: "default" | "success" | "warning" | "error" | "info" | "muted";
  prompt?: string | boolean;
};

type TerminalBlockProps = {
  title?: string;
  caption?: string;
  lines: Array<string | TerminalLine>;
};

const toneClassName: Record<NonNullable<TerminalLine["tone"]>, string> = {
  default: "text-[var(--code-text)]",
  success: "text-[var(--code-inserted)]",
  warning: "text-[var(--code-number)]",
  error: "text-[var(--code-deleted)]",
  info: "text-[var(--code-function)]",
  muted: "text-[var(--code-comment)]",
};

export function TerminalBlock({ title, caption, lines }: TerminalBlockProps) {
  return (
    <figure className="my-10">
      {title ? (
        <div className="mb-3">
          <p className="text-sm font-medium text-[var(--ink-strong)]">{title}</p>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--code-border)] bg-[var(--code-bg)] text-[13.5px]">
        <div className="space-y-1.5 px-4 py-4 font-mono leading-7">
          {lines.map((line, index) => {
            const normalized = normalizeLine(line);
            const prompt = normalized.prompt;

            return (
              <div key={`${normalized.text}-${index}`} className="flex gap-3">
                {prompt ? (
                  <span className="select-none text-[var(--code-comment)]">{prompt}</span>
                ) : (
                  <span className="w-3 shrink-0" />
                )}
                <span className={`whitespace-pre-wrap break-words ${toneClassName[normalized.tone]}`}>
                  {normalized.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {caption ? <figcaption className={`mt-3 ${mdxMutedTextClass}`}>{caption}</figcaption> : null}
    </figure>
  );
}

function normalizeLine(line: string | TerminalLine): Required<TerminalLine> {
  if (typeof line !== "string") {
    return {
      text: line.text,
      tone: line.tone ?? "default",
      prompt:
        line.prompt === true ? "$" : typeof line.prompt === "string" ? line.prompt : "",
    };
  }

  if (line.startsWith("$ ")) {
    return { text: line.slice(2), tone: "default", prompt: "$" };
  }

  if (line.startsWith("> ")) {
    return { text: line.slice(2), tone: "info", prompt: ">" };
  }

  if (line.startsWith("[success] ")) {
    return { text: line.slice(10), tone: "success", prompt: "" };
  }

  if (line.startsWith("[warn] ")) {
    return { text: line.slice(7), tone: "warning", prompt: "" };
  }

  if (line.startsWith("[error] ")) {
    return { text: line.slice(8), tone: "error", prompt: "" };
  }

  if (line.startsWith("[info] ")) {
    return { text: line.slice(7), tone: "info", prompt: "" };
  }

  return { text: line, tone: "muted", prompt: "" };
}
