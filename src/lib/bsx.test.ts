import fixture from "../test/fixtures/lego-21318.bsx?raw";
import { describe, expect, it } from "vite-plus/test";

import { BsxParseError, parseBsx } from "./bsx";

const mini = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE BrickStoreXML>
<BrickStoreXML>
 <Inventory>
  <Item><ItemID>3023</ItemID><ItemTypeID>P</ItemTypeID><ColorID>11</ColorID><Qty>4</Qty><Remarks>Bag 2</Remarks></Item>
  <Item><ItemID>3001</ItemID><ItemTypeID>P</ItemTypeID><ColorID>5</ColorID><Qty>2</Qty><Remarks>Bag 1</Remarks></Item>
  <Item><ItemID>3024</ItemID><ItemTypeID>P</ItemTypeID><ColorID>1</ColorID><Qty>7</Qty><Remarks>Bag 2</Remarks></Item>
  <Item><ItemID>970c00</ItemID><ItemTypeID>P</ItemTypeID><ColorID>85</ColorID><Qty>1</Qty><Status>E</Status><Remarks>Extra parts</Remarks></Item>
  <Item><ItemID>4073</ItemID><ItemTypeID>P</ItemTypeID><ColorID>9999</ColorID><Qty>3</Qty></Item>
 </Inventory>
</BrickStoreXML>`;

describe("parseBsx", () => {
  it("groups items by their Remarks into bags, in order of first appearance", () => {
    const bags = parseBsx(mini);
    expect(bags.map((b) => b.name)).toEqual(["Bag 2", "Bag 1", "Extra parts", "No bag"]);
    expect(bags[0].lines.map((l) => l.itemId)).toEqual(["3023", "3024"]);
  });

  it("reads part number, colour, quantity and a 1-based position per bag", () => {
    const [bag2] = parseBsx(mini);
    expect(bag2.lines[1]).toMatchObject({
      itemId: "3024",
      itemTypeId: "P",
      colorId: 1,
      colorName: "White",
      qty: 7,
      position: 2,
      bag: "Bag 2",
    });
  });

  it("gives every line a unique key", () => {
    const keys = parseBsx(fixture).flatMap((b) => b.lines.map((l) => l.key));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("flags extra parts and falls back for unknown colours", () => {
    const bags = parseBsx(mini);
    expect(bags[2].lines[0].isExtra).toBe(true);
    expect(bags[0].lines[0].isExtra).toBe(false);
    expect(bags[3].lines[0].colorName).toBe("Color #9999");
  });

  it("parses the full 21318 inventory", () => {
    const bags = parseBsx(fixture);
    expect(bags).toHaveLength(20);
    expect(bags[0].name).toBe("Bag 1");
    expect(bags[19].name).toBe("Extra parts");
    const lines = bags.flatMap((b) => b.lines);
    expect(lines).toHaveLength(885);
    expect(lines.reduce((n, l) => n + l.qty, 0)).toBe(3036);
    expect(bags.find((b) => b.name === "Bag 13")?.lines).toHaveLength(31);
  });

  it("names every colour used in the 21318 inventory", () => {
    const unnamed = parseBsx(fixture)
      .flatMap((b) => b.lines)
      .filter((l) => l.colorName.startsWith("Color #"));
    expect(unnamed).toEqual([]);
  });

  it("rejects input that is not a BrickStore inventory", () => {
    expect(() => parseBsx("not xml at all <")).toThrow(BsxParseError);
    expect(() => parseBsx("<html><body/></html>")).toThrow(BsxParseError);
  });
});
