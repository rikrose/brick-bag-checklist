import { ArrowUpRightIcon } from "lucide-react";
import { useMemo } from "react";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import type { Bag, BsxLine } from "#/lib/bsx";
import { type ChecklistState, computeMissing } from "#/lib/checklist";
import { type ElementIndex, elementInfoFor } from "#/lib/elements";

import { componentNumber } from "./format";
import { PartImage } from "./part-image";

export interface MissingListProps {
  bags: Bag[];
  elements: ElementIndex | undefined;
  state: ChecklistState;
  /** Opens the line's bag and jumps to the line. */
  onShow: (line: BsxLine) => void;
}

export function MissingList({ bags, elements, state, onShow }: MissingListProps) {
  const { total, items } = useMemo(() => computeMissing(bags, state), [bags, state]);
  return (
    <section aria-labelledby="missing-heading">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2 id="missing-heading" className="flex items-baseline gap-2">
              Missing pieces
              <span data-testid="missing-total" className="tabular-nums">
                {total}
              </span>
            </h2>
          </CardTitle>
          <CardDescription>
            Bag quantity minus “Have”, for every line where “Have” is filled in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">Nothing missing so far.</p>
          ) : (
            <ul className="divide-y">
              {items.map(({ line, have, missing }) => {
                const name = elementInfoFor(elements, line)?.name;
                return (
                  <li
                    key={line.key}
                    data-testid={`missing-${line.itemId}`}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2"
                  >
                    <PartImage line={line} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-mono font-medium" title="Component number">
                          {componentNumber(elements, line)}
                        </span>
                        <span className="text-muted-foreground font-mono text-xs">
                          {line.itemId}
                        </span>
                        <span>{line.colorName}</span>
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {name ? `${name} · ` : ""}
                        {line.bag} · have {have} of {line.qty}
                      </div>
                    </div>
                    {/* On narrow screens these take their own line, aligned right. */}
                    <div className="flex basis-full items-center justify-end gap-3 sm:basis-auto">
                      <Badge variant="destructive" className="tabular-nums">
                        {missing} missing
                      </Badge>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onShow(line)}
                        // Starts with the visible text, so voice control can use it (WCAG 2.5.3).
                        aria-label={`Show in bag: ${line.itemId} ${line.colorName}, ${line.bag}`}
                      >
                        Show in bag
                        <ArrowUpRightIcon aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
