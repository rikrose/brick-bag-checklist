import { describe, expect, it, vi } from "vite-plus/test";

import type { BsxLine } from "./bsx";
import {
  RebrickableError,
  type RebrickableSetPart,
  buildElementIndex,
  elementInfoFor,
  fetchSetParts,
  parseSetNumber,
} from "./elements";

function rbPart(
  partNum: string,
  blPart: string[] | undefined,
  blColor: number[],
  elementId: string | null,
  name = `Part ${partNum}`,
  isSpare = false,
): RebrickableSetPart {
  return {
    part: {
      part_num: partNum,
      name,
      external_ids: blPart ? { BrickLink: blPart } : {},
    },
    color: { id: 999, name: "x", external_ids: { BrickLink: { ext_ids: blColor } } },
    element_id: elementId,
    quantity: 1,
    is_spare: isSpare,
  };
}

function line(itemId: string, colorId: number): BsxLine {
  return {
    key: "0:1",
    bag: "Bag 1",
    position: 1,
    itemId,
    itemTypeId: "P",
    colorId,
    colorName: "",
    qty: 1,
    isExtra: false,
  };
}

describe("parseSetNumber", () => {
  it("finds the set number in the file name and defaults the variant to -1", () => {
    expect(parseSetNumber("lego-21318.bsx")).toBe("21318-1");
    expect(parseSetNumber("070e8a5f-lego-21318.bsx")).toBe("21318-1");
    expect(parseSetNumber("21318.bsx")).toBe("21318-1");
  });

  it("keeps an explicit variant", () => {
    expect(parseSetNumber("10294-2 Titanic.bsx")).toBe("10294-2");
  });

  it("returns null when there is no set number", () => {
    expect(parseSetNumber("my parts.bsx")).toBeNull();
  });
});

describe("buildElementIndex / elementInfoFor", () => {
  const index = buildElementIndex([
    rbPart("2456", ["2456"], [1], "4181142", "Brick 2 x 6"),
    rbPart("2456", ["2456"], [1], "4181142", "Brick 2 x 6", true),
    rbPart("3023", ["3023"], [88], "4211065", "Plate 1 x 2"),
    rbPart("3023", ["3023"], [88], "6178285", "Plate 1 x 2"),
    rbPart("3069b", ["3069", "3069b"], [11], "306926", "Tile 1 x 2"),
    rbPart("4073", undefined, [5], "614121", "Plate Round 1 x 1"),
    rbPart("973pr1", ["973pb3167c01"], [2], null, "Torso"),
  ]);

  it("maps a BrickLink part and colour to the LEGO element ID", () => {
    expect(elementInfoFor(index, line("2456", 1))).toEqual({
      elementIds: ["4181142"],
      name: "Brick 2 x 6",
    });
  });

  it("lists every distinct element ID used in the set for that part and colour", () => {
    expect(elementInfoFor(index, line("3023", 88))?.elementIds).toEqual(["4211065", "6178285"]);
  });

  it("matches any of the part's BrickLink IDs", () => {
    expect(elementInfoFor(index, line("3069", 11))?.elementIds).toEqual(["306926"]);
  });

  it("falls back to the Rebrickable part number when there is no BrickLink ID", () => {
    expect(elementInfoFor(index, line("4073", 5))?.elementIds).toEqual(["614121"]);
  });

  it("keeps the name even when there is no element ID", () => {
    expect(elementInfoFor(index, line("973pb3167c01", 2))).toEqual({
      elementIds: [],
      name: "Torso",
    });
  });

  it("returns undefined for parts not in the inventory", () => {
    expect(elementInfoFor(index, line("9999", 1))).toBeUndefined();
    expect(elementInfoFor(undefined, line("2456", 1))).toBeUndefined();
  });
});

describe("fetchSetParts", () => {
  function json(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), { status });
  }

  it("follows pagination and sends the API key", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async (input) => {
      const url = input as string;
      return url.includes("page=2")
        ? json({ next: null, results: [rbPart("b", ["b"], [1], "2")] })
        : json({
            next: "https://rebrickable.com/api/v3/lego/sets/21318-1/parts/?page=2",
            results: [rbPart("a", ["a"], [1], "1")],
          });
    });
    const parts = await fetchSetParts("21318-1", "KEY", fetchImpl);
    expect(parts.map((p) => p.element_id)).toEqual(["1", "2"]);
    const [firstUrl, init] = fetchImpl.mock.calls[0];
    expect(firstUrl as string).toContain("/api/v3/lego/sets/21318-1/parts/");
    expect(firstUrl as string).toContain("inc_minifig_parts=1");
    expect(new Headers(init?.headers).get("Authorization")).toBe("key KEY");
  });

  it("reports an unknown set clearly", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => json({ detail: "Not found." }, 404));
    await expect(fetchSetParts("1-1", "KEY", fetchImpl)).rejects.toThrow(RebrickableError);
    await expect(fetchSetParts("1-1", "KEY", fetchImpl)).rejects.toThrow(/not found/i);
  });

  it("reports a network failure clearly", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(fetchSetParts("21318-1", "KEY", fetchImpl)).rejects.toThrow(
      /could not reach rebrickable/i,
    );
  });

  it("reports a bad API key clearly", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => json({ detail: "Invalid key." }, 401));
    await expect(fetchSetParts("21318-1", "BAD", fetchImpl)).rejects.toThrow(/api key/i);
  });
});
