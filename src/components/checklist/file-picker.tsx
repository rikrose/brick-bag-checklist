import { useRef, useState } from "react";
import { ExternalLink, FileUp } from "lucide-react";

import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";

export interface FilePickerProps {
  /** The open file's name, if any. */
  fileName: string | null;
  error: string | null;
  bagCount: number;
  totalPieces: number;
  onFile: (file: File | undefined) => void;
}

const BRICKS_PER_BAG_URL = "https://bricksperbag.com/";

/**
 * Chooses the .bsx inventory, and reports what was loaded or why it failed.
 * Explains where the file comes from, and accepts a click or a drag and drop.
 */
export function FilePicker({ fileName, error, bagCount, totalPieces, onFile }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const loaded = fileName !== null && !error;

  const choose = () => inputRef.current?.click();

  return (
    <div className="flex flex-col gap-3">
      {!loaded && (
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold">Get your set's BSX file</h2>
          <ol className="text-muted-foreground list-decimal space-y-1 pl-5 text-sm">
            <li>
              Go to{" "}
              <a
                href={BRICKS_PER_BAG_URL}
                target="_blank"
                rel="noreferrer"
                className="text-primary inline-flex items-center gap-1 font-medium underline underline-offset-4"
              >
                bricksperbag.com
                <ExternalLink className="size-3" aria-hidden />
              </a>{" "}
              and enter your set number.
            </li>
            <li>
              Click <strong className="text-foreground">Download</strong>, then choose{" "}
              <strong className="text-foreground">BSX</strong>.
            </li>
            <li>Open the downloaded file here.</li>
          </ol>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) onFile(file);
        }}
        className={cn(
          "flex flex-col items-center gap-2 rounded-lg border-2 border-dashed p-4 text-center transition-colors sm:flex-row sm:text-left",
          dragging ? "border-primary bg-primary/5" : "border-input",
          loaded && "border-solid p-3",
        )}
      >
        <input
          ref={inputRef}
          id="bsx-file"
          type="file"
          className="sr-only"
          aria-label="BSX file"
          accept=".bsx,.xml,application/xml,text/xml"
          onChange={(e) => {
            onFile(e.currentTarget.files?.[0]);
            // Allow the same file to be chosen again after an error.
            e.currentTarget.value = "";
          }}
        />
        <FileUp className="text-muted-foreground size-6 shrink-0" aria-hidden />
        <div className="flex-1 text-sm">
          {loaded ? (
            <p>
              <span className="font-medium">{fileName}</span>
              <span className="text-muted-foreground">
                {" "}
                · {bagCount} bags, {totalPieces} pieces
              </span>
            </p>
          ) : (
            <p className="text-muted-foreground">
              Drag your <code>.bsx</code> file here, or choose it from your computer.
            </p>
          )}
        </div>
        <Button type="button" variant={loaded ? "outline" : "default"} onClick={choose}>
          {loaded ? "Open a different file" : "Choose .bsx file"}
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
