import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";

/**
 * The "Next Bag" button, sized by an invisible copy of a line's Complete and Have controls so it
 * sits exactly under them: scrolling down past the last line lands the pointer on it.
 */
export function NextBagButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex justify-end pt-2">
      <div className="grid">
        <div
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 flex h-0 items-center gap-4 overflow-hidden"
        >
          <span className="flex items-center gap-2">
            <span className="size-4 shrink-0" />
            <Label>Complete</Label>
          </span>
          <span className="flex items-center gap-2">
            <Label>Have</Label>
            <span className="w-16" />
          </span>
        </div>
        <Button type="button" className="col-start-1 row-start-1 w-full" onClick={onClick}>
          Next Bag
        </Button>
      </div>
    </div>
  );
}
