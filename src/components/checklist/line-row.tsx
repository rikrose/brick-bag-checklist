import { Checkbox } from "#/components/ui/checkbox";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import type { BsxLine } from "#/lib/bsx";
import { type ElementIndex, elementInfoFor } from "#/lib/elements";
import { cn } from "#/lib/utils";

import { componentNumber } from "./format";
import { PartImage } from "./part-image";

export interface LineRowProps {
  line: BsxLine;
  elements: ElementIndex | undefined;
  have: string;
  complete: boolean;
  onHave: (line: BsxLine, value: string) => void;
  onComplete: (line: BsxLine, complete: boolean) => void;
}

export function LineRow({ line, elements, have, complete, onHave, onComplete }: LineRowProps) {
  const name = elementInfoFor(elements, line)?.name;
  const completeId = `complete-${line.key}`;
  const haveId = `have-${line.key}`;
  return (
    <li
      data-testid={`line-${line.itemId}`}
      data-complete={complete}
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 py-2",
        // Muted text, not opacity: opacity would take the text below WCAG AA contrast.
        // Only the (non-text) part image is faded.
        complete && "text-muted-foreground [&_img]:opacity-50",
      )}
    >
      <PartImage line={line} />
      {/* Narrow: component number, part and colour stacked, quantity on the right.
          sm and up: one row of four columns. */}
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 sm:grid-cols-[7.5rem_minmax(0,1fr)_9rem_3.5rem]">
        <span className="font-mono text-sm font-medium" title="Component number">
          {componentNumber(elements, line)}
        </span>
        <span className="min-w-0" title="Part number">
          <span className="font-mono text-sm">{line.itemId}</span>
          {name && <span className="text-muted-foreground block truncate text-xs">{name}</span>}
        </span>
        <span className="truncate" title="Colour">
          {line.colorName}
        </span>
        <span
          className="col-start-2 row-span-3 row-start-1 text-right font-semibold tabular-nums sm:col-start-auto sm:row-span-1 sm:row-start-auto"
          title="Quantity in this bag"
        >
          ×{line.qty}
        </span>
      </div>
      {/* On narrow screens the controls take their own line, aligned right. */}
      <div className="ml-auto flex shrink-0 basis-full items-center justify-end gap-4 sm:basis-auto">
        <div className="flex items-center gap-2">
          <Checkbox
            id={completeId}
            checked={complete}
            onCheckedChange={(v) => onComplete(line, v === true)}
          />
          <Label htmlFor={completeId}>Complete</Label>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor={haveId}>Have</Label>
          <Input
            id={haveId}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={have}
            onChange={(e) => onHave(line, e.currentTarget.value)}
            className="h-8 w-16 text-right tabular-nums"
          />
        </div>
      </div>
    </li>
  );
}
