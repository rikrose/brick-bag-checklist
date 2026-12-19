/** Small, fixed inventory data shared by the Storybook stories. */
import type { Bag, BsxLine } from "#/lib/bsx";
import type { ChecklistState } from "#/lib/checklist";
import { colorName } from "#/lib/colors";
import type { ElementIndex } from "#/lib/elements";

function line(
  bagIndex: number,
  bag: string,
  position: number,
  itemId: string,
  colorId: number,
  qty: number,
): BsxLine {
  return {
    key: `${bagIndex}:${position}`,
    bag,
    position,
    itemId,
    itemTypeId: "P",
    colorId,
    colorName: colorName(colorId),
    qty,
    isExtra: false,
  };
}

export const bag1: Bag = {
  name: "Bag 1",
  lines: [
    line(0, "Bag 1", 1, "3023", 11, 4),
    line(0, "Bag 1", 2, "3001", 5, 2),
    line(0, "Bag 1", 3, "2456", 1, 1),
    line(0, "Bag 1", 4, "4073", 3, 12),
  ],
};

export const bag2: Bag = {
  name: "Bag 2",
  lines: [line(1, "Bag 2", 1, "3024", 1, 6), line(1, "Bag 2", 2, "3069b", 7, 3)],
};

export const bag3: Bag = {
  name: "Bag 3",
  lines: [line(2, "Bag 3", 1, "3622", 2, 2), line(2, "Bag 3", 2, "60581", 9, 1)],
};

export const bags: Bag[] = [bag1, bag2, bag3];

export const elements: ElementIndex = {
  "3023|11": { elementIds: ["302326"], name: "Plate 1 x 2" },
  "3001|5": { elementIds: ["300121", "4114324"], name: "Brick 2 x 4" },
  "2456|1": { elementIds: ["4181142"], name: "Brick 2 x 6" },
  "4073|3": { elementIds: ["614124"], name: "Plate Round 1 x 1 Straight Side" },
  "3024|1": { elementIds: ["302401"], name: "Plate 1 x 1" },
  "3069b|7": { elementIds: ["306923"], name: "Tile 1 x 2 with Groove" },
  "3622|2": { elementIds: ["4160158"], name: "Brick 1 x 3" },
};

/** Bag 1 has one complete line, one short line; Bag 2 is done; Bag 3 untouched. */
export const progress: ChecklistState = {
  "0:1": { have: "4", complete: true },
  "0:2": { have: "1", complete: false },
  "1:1": { have: "6", complete: true },
  "1:2": { have: "3", complete: true },
};

/** The same three bags as a BrickStore .bsx document. */
export const bsx = `<?xml version="1.0" encoding="UTF-8"?>
<BrickStoreXML><Inventory>
${bags
  .flatMap((b) => b.lines)
  .map(
    (l) =>
      `  <Item><ItemID>${l.itemId}</ItemID><ItemTypeID>P</ItemTypeID><ColorID>${l.colorId}</ColorID><Qty>${l.qty}</Qty><Remarks>${l.bag}</Remarks></Item>`,
  )
  .join("\n")}
</Inventory></BrickStoreXML>`;

/** An in-memory Web Storage, so stories never touch the real localStorage. */
export function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, String(v)),
  };
}
