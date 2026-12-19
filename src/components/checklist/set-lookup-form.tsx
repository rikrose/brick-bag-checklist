import type { ReactNode } from "react";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export type LookupStatus =
  | { status: "idle" }
  | { status: "loading"; setNum: string }
  | { status: "done"; setNum: string }
  | { status: "error"; message: string };

export interface SetLookupFormProps {
  setNum: string;
  lookup: LookupStatus;
  /** How many inventory lines got a component number from the last lookup. */
  matched: { found: number; total: number };
  onSetNumChange: (value: string) => void;
  /** Called with the trimmed set number; never with an empty one. */
  onLookup: (setNum: string) => void;
  /** Extra controls shown at the right end of the input row. */
  actions?: ReactNode;
}

/** Looks up LEGO component numbers for the inventory by set number. */
export function SetLookupForm({
  setNum,
  lookup,
  matched,
  onSetNumChange,
  onLookup,
  actions,
}: SetLookupFormProps) {
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const num = setNum.trim();
        if (num) onLookup(num);
      }}
    >
      <Label htmlFor="set-number">Set number (for component numbers)</Label>
      <div className="flex gap-2">
        <Input
          id="set-number"
          value={setNum}
          placeholder="e.g. 21318-1"
          onChange={(e) => onSetNumChange(e.currentTarget.value)}
          className="max-w-48"
        />
        <Button type="submit" variant="outline" disabled={lookup.status === "loading"}>
          Look up
        </Button>
        {actions && <div className="ml-auto flex gap-2">{actions}</div>}
      </div>
      {lookup.status === "loading" && (
        <p className="text-muted-foreground text-sm">
          Looking up component numbers for {lookup.setNum}…
        </p>
      )}
      {lookup.status === "done" && (
        <p className="text-muted-foreground text-sm">
          Component numbers from Rebrickable set {lookup.setNum}: {matched.found} of {matched.total}{" "}
          lines matched.
        </p>
      )}
      {lookup.status === "error" && (
        <p role="alert" className="text-destructive text-sm">
          {lookup.message}
        </p>
      )}
    </form>
  );
}
