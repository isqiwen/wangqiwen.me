export type DiffContentRow = {
  kind: "context" | "removed" | "added";
  beforeLine: number | null;
  afterLine: number | null;
  content: string;
};

export type DiffRow =
  | DiffContentRow
  | {
      kind: "collapsed";
      count: number;
    };

export type SplitDiffRow =
  | {
      kind: "split";
      before: DiffContentRow | null;
      after: DiffContentRow | null;
    }
  | {
      kind: "collapsed";
      count: number;
    };

type ExpandedDiffRow = DiffContentRow;

export function buildDiffRows(before: string, after: string, contextLines = 3): DiffRow[] {
  const rows = buildExpandedRows(toLines(before), toLines(after));
  const changedIndexes = rows.flatMap((row, index) => (row.kind === "context" ? [] : [index]));

  if (changedIndexes.length === 0) {
    return rows;
  }

  const visible = new Set<number>();
  const radius = Math.max(0, Math.floor(contextLines));

  for (const index of changedIndexes) {
    for (let candidate = Math.max(0, index - radius); candidate <= Math.min(rows.length - 1, index + radius); candidate += 1) {
      visible.add(candidate);
    }
  }

  const output: DiffRow[] = [];
  let hiddenCount = 0;

  for (let index = 0; index < rows.length; index += 1) {
    if (!visible.has(index)) {
      hiddenCount += 1;
      continue;
    }

    if (hiddenCount > 0) {
      output.push({ kind: "collapsed", count: hiddenCount });
      hiddenCount = 0;
    }

    output.push(rows[index]);
  }

  if (hiddenCount > 0) {
    output.push({ kind: "collapsed", count: hiddenCount });
  }

  return output;
}

export function buildSplitDiffRows(before: string, after: string, contextLines = 3): SplitDiffRow[] {
  const rows = buildDiffRows(before, after, contextLines);
  const output: SplitDiffRow[] = [];
  let index = 0;

  while (index < rows.length) {
    const row = rows[index];

    if (row.kind === "collapsed") {
      output.push(row);
      index += 1;
      continue;
    }

    if (row.kind === "context") {
      output.push({ kind: "split", before: row, after: row });
      index += 1;
      continue;
    }

    const removed: DiffContentRow[] = [];
    const added: DiffContentRow[] = [];

    while (index < rows.length) {
      const change = rows[index];
      if (change.kind === "collapsed" || change.kind === "context") break;
      if (change.kind === "removed") removed.push(change);
      if (change.kind === "added") added.push(change);
      index += 1;
    }

    const count = Math.max(removed.length, added.length);
    for (let offset = 0; offset < count; offset += 1) {
      output.push({
        kind: "split",
        before: removed[offset] ?? null,
        after: added[offset] ?? null,
      });
    }
  }

  return output;
}

export function buildUnifiedDiff(
  before: string,
  after: string,
  options: {
    beforeLabel?: string;
    afterLabel?: string;
    contextLines?: number;
  } = {},
): string {
  const beforeLines = toLines(before);
  const afterLines = toLines(after);
  if (
    beforeLines.length === afterLines.length &&
    beforeLines.every((line, index) => line === afterLines[index])
  ) {
    return "";
  }

  const rows = buildDiffRows(before, after, options.contextLines ?? 3);
  const beforeLabel = options.beforeLabel ?? "Before";
  const afterLabel = options.afterLabel ?? "After";
  const output: string[] = [`--- ${beforeLabel}`, `+++ ${afterLabel}`];

  const hunks: DiffContentRow[][] = [];
  let currentHunk: DiffContentRow[] = [];

  for (const row of rows) {
    if (row.kind === "collapsed") {
      if (currentHunk.length > 0) {
        hunks.push(currentHunk);
        currentHunk = [];
      }
      continue;
    }
    currentHunk.push(row);
  }
  if (currentHunk.length > 0) {
    hunks.push(currentHunk);
  }

  for (const hunk of hunks) {
    const beforeNums = hunk
      .map(row => row.beforeLine)
      .filter((line): line is number => line !== null);
    const afterNums = hunk
      .map(row => row.afterLine)
      .filter((line): line is number => line !== null);
    const beforeStart = beforeNums[0] ?? 0;
    const afterStart = afterNums[0] ?? 0;
    output.push(
      `@@ -${beforeStart},${beforeNums.length} +${afterStart},${afterNums.length} @@`,
    );

    for (const row of hunk) {
      const prefix =
        row.kind === "added" ? "+" : row.kind === "removed" ? "-" : " ";
      output.push(`${prefix}${row.content}`);
    }
  }

  return `${output.join("\n")}\n`;
}

function buildExpandedRows(before: string[], after: string[]): ExpandedDiffRow[] {
  let prefix = 0;
  while (
    prefix < before.length &&
    prefix < after.length &&
    before[prefix] === after[prefix]
  ) {
    prefix += 1;
  }

  let beforeEnd = before.length;
  let afterEnd = after.length;
  while (
    beforeEnd > prefix &&
    afterEnd > prefix &&
    before[beforeEnd - 1] === after[afterEnd - 1]
  ) {
    beforeEnd -= 1;
    afterEnd -= 1;
  }

  const rows: ExpandedDiffRow[] = [];
  for (let index = 0; index < prefix; index += 1) {
    rows.push({
      kind: "context",
      beforeLine: index + 1,
      afterLine: index + 1,
      content: before[index],
    });
  }

  const middleBefore = before.slice(prefix, beforeEnd);
  const middleAfter = after.slice(prefix, afterEnd);

  if (middleBefore.length > 0 || middleAfter.length > 0) {
    const lengths = Array.from(
      { length: middleBefore.length + 1 },
      () => new Uint32Array(middleAfter.length + 1),
    );

    for (let beforeIndex = middleBefore.length - 1; beforeIndex >= 0; beforeIndex -= 1) {
      for (let afterIndex = middleAfter.length - 1; afterIndex >= 0; afterIndex -= 1) {
        lengths[beforeIndex][afterIndex] =
          middleBefore[beforeIndex] === middleAfter[afterIndex]
            ? lengths[beforeIndex + 1][afterIndex + 1] + 1
            : Math.max(
                lengths[beforeIndex + 1][afterIndex],
                lengths[beforeIndex][afterIndex + 1],
              );
      }
    }

    let beforeIndex = 0;
    let afterIndex = 0;

    while (beforeIndex < middleBefore.length || afterIndex < middleAfter.length) {
      if (middleBefore[beforeIndex] === middleAfter[afterIndex]) {
        rows.push({
          kind: "context",
          beforeLine: prefix + beforeIndex + 1,
          afterLine: prefix + afterIndex + 1,
          content: middleBefore[beforeIndex],
        });
        beforeIndex += 1;
        afterIndex += 1;
        continue;
      }

      const removeBefore =
        beforeIndex < middleBefore.length &&
        (afterIndex === middleAfter.length ||
          lengths[beforeIndex + 1][afterIndex] >=
            lengths[beforeIndex][afterIndex + 1]);

      if (removeBefore) {
        rows.push({
          kind: "removed",
          beforeLine: prefix + beforeIndex + 1,
          afterLine: null,
          content: middleBefore[beforeIndex],
        });
        beforeIndex += 1;
        continue;
      }

      rows.push({
        kind: "added",
        beforeLine: null,
        afterLine: prefix + afterIndex + 1,
        content: middleAfter[afterIndex],
      });
      afterIndex += 1;
    }
  }

  const suffixCount = before.length - beforeEnd;
  for (let offset = 0; offset < suffixCount; offset += 1) {
    rows.push({
      kind: "context",
      beforeLine: beforeEnd + offset + 1,
      afterLine: afterEnd + offset + 1,
      content: before[beforeEnd + offset],
    });
  }

  return rows;
}

function toLines(source: string): string[] {
  const normalized = source.replace(/\r\n?/g, "\n");
  if (!normalized) return [];
  return normalized.endsWith("\n") ? normalized.slice(0, -1).split("\n") : normalized.split("\n");
}
