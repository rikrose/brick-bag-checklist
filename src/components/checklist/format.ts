import type { BsxLine } from "#/lib/bsx";
import type { BagStatus } from "#/lib/checklist";
import { type ElementIndex, elementInfoFor } from "#/lib/elements";

/** The LEGO element ID(s) for a line, or a dash when unknown. */
export function componentNumber(elements: ElementIndex | undefined, line: BsxLine): string {
  return elementInfoFor(elements, line)?.elementIds.join(" / ") || "—";
}

/** The text says the status too, so colour is never the only cue. */
export function statusLabel({ kind, checked, total, missing }: BagStatus): string {
  switch (kind) {
    case "not-started":
      return `Not started · 0/${total}`;
    case "in-progress":
      return `Checking · ${checked}/${total}`;
    case "complete":
      return `Complete · ${total}/${total}`;
    case "missing":
      return `${missing} missing · ${total}/${total}`;
  }
}

/** Total pieces across a set of lines. */
export function pieceCount(lines: readonly BsxLine[]): number {
  return lines.reduce((n, l) => n + l.qty, 0);
}
