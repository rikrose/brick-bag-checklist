import { describe, expect, it } from "vite-plus/test";

import type { Bag, BsxLine } from "./bsx";
import {
  computeMissing,
  getBagStatus,
  getLineState,
  isValidHave,
  setHave,
  toggleComplete,
} from "./checklist";

function line(partial: Partial<BsxLine> & { key: string; qty: number }): BsxLine {
  return {
    bag: "Bag 1",
    position: 1,
    itemId: "3023",
    itemTypeId: "P",
    colorId: 11,
    colorName: "Black",
    isExtra: false,
    ...partial,
  };
}

const a = line({ key: "a", qty: 4 });
const b = line({ key: "b", qty: 10, itemId: "3001", bag: "Bag 2" });
const c = line({ key: "c", qty: 2 });
const bags: Bag[] = [
  { name: "Bag 1", lines: [a, c] },
  { name: "Bag 2", lines: [b] },
];

describe("isValidHave", () => {
  it("accepts empty or digits only", () => {
    expect(isValidHave("")).toBe(true);
    expect(isValidHave("0")).toBe(true);
    expect(isValidHave("12")).toBe(true);
  });

  it("rejects anything else", () => {
    for (const v of ["-1", "1.5", "1e3", " 3", "3 ", "abc", "+2", "٣"]) {
      expect(isValidHave(v), v).toBe(false);
    }
  });
});

describe("line state", () => {
  it("starts with Have empty and not complete", () => {
    expect(getLineState({}, "a")).toEqual({ have: "", complete: false });
  });

  it("checking Complete fills Have with the bag quantity", () => {
    const s = toggleComplete({}, a, true);
    expect(getLineState(s, "a")).toEqual({ have: "4", complete: true });
  });

  it("unchecking Complete keeps the Have value", () => {
    const s = toggleComplete(toggleComplete({}, a, true), a, false);
    expect(getLineState(s, "a")).toEqual({ have: "4", complete: false });
  });

  it("setHave stores digits and ignores invalid input", () => {
    let s = setHave({}, a, "3");
    expect(getLineState(s, "a").have).toBe("3");
    s = setHave(s, a, "3x");
    expect(getLineState(s, "a").have).toBe("3");
    s = setHave(s, a, "");
    expect(getLineState(s, "a").have).toBe("");
  });

  it("editing Have to a different number clears Complete", () => {
    let s = toggleComplete({}, a, true);
    s = setHave(s, a, "4");
    expect(getLineState(s, "a").complete).toBe(true);
    s = setHave(s, a, "2");
    expect(getLineState(s, "a")).toEqual({ have: "2", complete: false });
  });

  it("does not mutate the previous state", () => {
    const s0 = {};
    setHave(s0, a, "1");
    toggleComplete(s0, a, true);
    expect(s0).toEqual({});
  });
});

describe("computeMissing", () => {
  it("is empty when nothing has been filled in", () => {
    expect(computeMissing(bags, {})).toEqual({ total: 0, items: [] });
  });

  it("only counts lines where Have is filled in", () => {
    let s = setHave({}, a, "1");
    s = setHave(s, b, "10");
    const result = computeMissing(bags, s);
    expect(result.total).toBe(3);
    expect(result.items).toEqual([{ line: a, have: 1, missing: 3 }]);
  });

  it("treats Have of 0 as all missing and sums across bags", () => {
    let s = setHave({}, a, "0");
    s = setHave(s, b, "7");
    const result = computeMissing(bags, s);
    expect(result.total).toBe(7);
    expect(result.items.map((i) => [i.line.key, i.missing])).toEqual([
      ["a", 4],
      ["b", 3],
    ]);
  });

  it("never reports negative missing when Have exceeds the quantity", () => {
    const s = setHave({}, c, "9");
    expect(computeMissing(bags, s)).toEqual({ total: 0, items: [] });
  });

  it("completed lines are never missing", () => {
    const s = toggleComplete({}, b, true);
    expect(computeMissing(bags, s).total).toBe(0);
  });
});

describe("getBagStatus", () => {
  const bag1 = bags[0]!;

  it("is not started when no line is touched", () => {
    expect(getBagStatus(bag1, {})).toEqual({ kind: "not-started", checked: 0, total: 2, missing: 0 });
  });

  it("is in progress when some lines are checked", () => {
    expect(getBagStatus(bag1, toggleComplete({}, a, true)).kind).toBe("in-progress");
    expect(getBagStatus(bag1, setHave({}, c, "1")).kind).toBe("in-progress");
  });

  it("is complete when every line is checked and nothing is short", () => {
    let s = toggleComplete({}, a, true);
    s = setHave(s, c, "2");
    expect(getBagStatus(bag1, s)).toEqual({ kind: "complete", checked: 2, total: 2, missing: 0 });
  });

  it("counts surplus as present, not missing", () => {
    let s = toggleComplete({}, a, true);
    s = setHave(s, c, "5");
    expect(getBagStatus(bag1, s).kind).toBe("complete");
  });

  it("is missing when every line is checked and pieces are short", () => {
    let s = setHave({}, a, "1");
    s = setHave(s, c, "0");
    expect(getBagStatus(bag1, s)).toEqual({ kind: "missing", checked: 2, total: 2, missing: 5 });
  });
});
