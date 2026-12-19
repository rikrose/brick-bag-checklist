import { createContext, useContext, useState } from "react";

import type { BsxLine } from "#/lib/bsx";

/** Builds the image URL for a part. */
export type PartImageSource = (line: BsxLine) => string;

export const bricklinkImageUrl: PartImageSource = (line) =>
  `https://img.bricklink.com/ItemImage/${line.itemTypeId}N/${line.colorId}/${encodeURIComponent(line.itemId)}.png`;

/**
 * Where part images come from. The app uses BrickLink; Storybook swaps in local placeholders so
 * visual tests do not depend on the network.
 */
export const PartImageSourceContext = createContext<PartImageSource>(bricklinkImageUrl);

export function PartImage({ line }: { line: BsxLine }) {
  const source = useContext(PartImageSourceContext);
  const [failed, setFailed] = useState(false);
  return (
    <div className="bg-muted/40 flex size-12 shrink-0 items-center justify-center rounded-md border">
      {failed ? (
        <span className="text-muted-foreground text-[10px]">no image</span>
      ) : (
        <img
          src={source(line)}
          alt={`${line.colorName} ${line.itemId}`}
          loading="lazy"
          className="max-h-11 max-w-11 object-contain"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
