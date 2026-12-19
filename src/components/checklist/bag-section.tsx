import { useCallback, useEffect, useRef } from "react";

import { AccordionContent, AccordionItem, AccordionTrigger } from "#/components/ui/accordion";
import type { Bag } from "#/lib/bsx";
import { type ChecklistState, getBagStatus, getLineState } from "#/lib/checklist";
import type { ElementIndex } from "#/lib/elements";

import { BagStatusBadge } from "./bag-status-badge";
import { pieceCount } from "./format";
import { LineRow, type LineRowProps } from "./line-row";
import { NextBagButton } from "./next-bag-button";

/** Longest we wait for the open animation before jumping anyway. */
const JUMP_FALLBACK_MS = 500;

/** Something to do once a bag is open and its open animation has finished. */
export interface PendingJump {
  bag: string;
  run: () => void;
}

export interface BagSectionProps {
  bag: Bag;
  elements: ElementIndex | undefined;
  state: ChecklistState;
  onHave: LineRowProps["onHave"];
  onComplete: LineRowProps["onComplete"];
  /** Closes this bag and opens the next one. */
  onNext: (bag: Bag) => void;
  /** Runs once this bag is open and its open animation has finished. */
  pendingJump: PendingJump | null;
  onJumped: () => void;
}

/** One bag in the checklist accordion. Render inside an `Accordion`. */
export function BagSection({
  bag,
  elements,
  state,
  onHave,
  onComplete,
  onNext,
  pendingJump,
  onJumped,
}: BagSectionProps) {
  const status = getBagStatus(bag, state);
  const contentRef = useRef<HTMLDivElement>(null);
  const pending = pendingJump?.bag === bag.name ? pendingJump : null;

  const jump = useCallback(() => {
    if (!pending) return;
    pending.run();
    onJumped();
  }, [pending, onJumped]);

  // The content grows from 0px while it opens, so scrolling then lands in the wrong place.
  // Jump now if nothing is animating (bag already open, or reduced motion); otherwise wait for
  // onAnimationEnd below, with a timeout in case that never fires.
  useEffect(() => {
    if (!pending) return;
    const content = contentRef.current;
    if (!content) return;
    if (!content.getAnimations?.().length) {
      jump();
      return;
    }
    const timer = window.setTimeout(jump, JUMP_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [pending, jump]);

  return (
    <AccordionItem value={bag.name} data-bag={bag.name} className="scroll-mt-4">
      {/* h2: bags sit directly under the page's h1. */}
      <AccordionTrigger level={2} className="items-center">
        {/* Wraps on narrow screens: the badge moves to its own line, still right-aligned. */}
        <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-base whitespace-nowrap">{bag.name}</span>{" "}
          <span className="text-muted-foreground text-xs font-normal whitespace-nowrap">
            {bag.lines.length} lines · {pieceCount(bag.lines)} pieces
          </span>{" "}
          <BagStatusBadge status={status} bagName={bag.name} className="ml-auto tabular-nums" />
        </span>
      </AccordionTrigger>
      <AccordionContent
        ref={contentRef}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget) jump();
        }}
      >
        <ul className="divide-y">
          {bag.lines.map((line) => {
            const s = getLineState(state, line.key);
            return (
              <LineRow
                key={line.key}
                line={line}
                elements={elements}
                have={s.have}
                complete={s.complete}
                onHave={onHave}
                onComplete={onComplete}
              />
            );
          })}
        </ul>
        <NextBagButton onClick={() => onNext(bag)} />
      </AccordionContent>
    </AccordionItem>
  );
}
