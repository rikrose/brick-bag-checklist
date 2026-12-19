import { X } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Card, CardContent } from "#/components/ui/card";

import { FilePicker, type FilePickerProps } from "./file-picker";
import { SetLookupForm, type SetLookupFormProps } from "./set-lookup-form";

export interface InventoryCardProps extends FilePickerProps, Omit<SetLookupFormProps, "actions"> {
  /** Closes the file and goes back to the first screen. */
  onClear: () => void;
}

/** Chooses the .bsx file and, once one is open, looks up its component numbers. */
export function InventoryCard({
  fileName,
  error,
  bagCount,
  totalPieces,
  onFile,
  setNum,
  lookup,
  matched,
  onSetNumChange,
  onLookup,
  onClear,
}: InventoryCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <FilePicker
          fileName={fileName}
          error={error}
          bagCount={bagCount}
          totalPieces={totalPieces}
          onFile={onFile}
        />
        {fileName && (
          <SetLookupForm
            setNum={setNum}
            lookup={lookup}
            matched={matched}
            onSetNumChange={onSetNumChange}
            onLookup={onLookup}
            actions={
              <Button type="button" variant="outline" onClick={onClear}>
                <X aria-hidden />
                Clear file
              </Button>
            }
          />
        )}
      </CardContent>
    </Card>
  );
}
