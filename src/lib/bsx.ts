import { colorName } from "./colors";

export interface BsxLine {
  /** Unique key for this line across the whole inventory. */
  key: string;
  bag: string;
  /** 1-based position of this line within its bag. */
  position: number;
  /** BrickLink part number, e.g. "3023". */
  itemId: string;
  /** BrickLink item type: P = part, M = minifig, … */
  itemTypeId: string;
  colorId: number;
  colorName: string;
  qty: number;
  /** BrickStore marks spare parts with <Status>E</Status>. */
  isExtra: boolean;
}

export interface Bag {
  name: string;
  lines: BsxLine[];
}

export class BsxParseError extends Error {
  override name = "BsxParseError";
}

const NO_BAG = "No bag";

function text(el: Element, tag: string): string {
  return el.getElementsByTagName(tag)[0]?.textContent?.trim() ?? "";
}

/** Parse a BrickStore/BrickLink .bsx XML document into bags, keyed by each item's Remarks. */
export function parseBsx(xml: string): Bag[] {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.getElementsByTagName("parsererror").length > 0) {
    throw new BsxParseError("This file is not valid XML.");
  }
  const inventory = doc.getElementsByTagName("Inventory")[0];
  if (doc.documentElement.nodeName !== "BrickStoreXML" || !inventory) {
    throw new BsxParseError("This is not a BrickStore (.bsx) inventory file.");
  }

  const bags = new Map<string, Bag & { index: number }>();
  for (const item of Array.from(inventory.getElementsByTagName("Item"))) {
    const bagName = text(item, "Remarks") || NO_BAG;
    let bag = bags.get(bagName);
    if (!bag) {
      bag = { name: bagName, lines: [], index: bags.size };
      bags.set(bagName, bag);
    }
    const colorId = Number.parseInt(text(item, "ColorID"), 10) || 0;
    const qty = Number.parseInt(text(item, "Qty"), 10);
    const position = bag.lines.length + 1;
    bag.lines.push({
      key: `${bag.index}:${position}`,
      bag: bagName,
      position,
      itemId: text(item, "ItemID"),
      itemTypeId: text(item, "ItemTypeID") || "P",
      colorId,
      colorName: colorName(colorId),
      qty: Number.isFinite(qty) && qty > 0 ? qty : 0,
      isExtra: text(item, "Status") === "E",
    });
  }
  return [...bags.values()].map(({ name, lines }) => ({ name, lines }));
}
