import type { Bag, BsxLine } from "#/lib/bsx";
import type { ChecklistState } from "#/lib/checklist";
import type { ElementIndex } from "#/lib/elements";
import { Accordion } from "#/components/ui/accordion";
import { Card, CardContent } from "#/components/ui/card";

import { BagSection, type PendingJump } from "./bag-section";

export interface BagListProps {
  bags: Bag[];
  elements: ElementIndex | undefined;
  state: ChecklistState;
  /** Names of the bags that are open. */
  openBags: string[];
  onOpenBagsChange: (open: string[]) => void;
  onHave: (line: BsxLine, value: string) => void;
  onComplete: (line: BsxLine, complete: boolean) => void;
  onNext: (bag: Bag) => void;
  pendingJump: PendingJump | null;
  onJumped: () => void;
}

/** Every bag in the inventory, as an accordion of bag sections. */
export function BagList({
  bags,
  elements,
  state,
  openBags,
  onOpenBagsChange,
  onHave,
  onComplete,
  onNext,
  pendingJump,
  onJumped,
}: BagListProps) {
  return (
    <Card className="py-2">
      <CardContent>
        <Accordion type="multiple" value={openBags} onValueChange={onOpenBagsChange}>
          {bags.map((bag) => (
            <BagSection
              key={bag.name}
              bag={bag}
              elements={elements}
              state={state}
              onHave={onHave}
              onComplete={onComplete}
              onNext={onNext}
              pendingJump={pendingJump}
              onJumped={onJumped}
            />
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
