import { describe, expect, it } from "vite-plus/test";

import { type SavedChecklist, loadLastFile, loadSaved, saveChecklist } from "./storage";

function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => void m.delete(k),
    setItem: (k, v) => void m.set(k, String(v)),
  };
}

const saved: SavedChecklist = {
  xml: "<BrickStoreXML/>",
  state: { "0:1": { have: "3", complete: false }, "0:2": { have: "4", complete: true } },
  setNum: "21318-1",
  elements: { "2456|1": { elementIds: ["4181142"], name: "Brick 2 x 6" } },
};

describe("checklist storage", () => {
  it("round-trips progress keyed by file name", () => {
    const s = memoryStorage();
    saveChecklist(s, "lego-21318.bsx", saved);
    expect(loadSaved(s, "lego-21318.bsx")).toEqual(saved);
  });

  it("keeps different file names separate", () => {
    const s = memoryStorage();
    saveChecklist(s, "a.bsx", saved);
    saveChecklist(s, "b.bsx", { ...saved, state: {} });
    expect(loadSaved(s, "a.bsx")?.state).toEqual(saved.state);
    expect(loadSaved(s, "b.bsx")?.state).toEqual({});
    expect(loadSaved(s, "c.bsx")).toBeNull();
  });

  it("remembers the last saved file", () => {
    const s = memoryStorage();
    expect(loadLastFile(s)).toBeNull();
    saveChecklist(s, "a.bsx", saved);
    saveChecklist(s, "b.bsx", saved);
    expect(loadLastFile(s)).toBe("b.bsx");
  });

  it("ignores corrupt data", () => {
    const s = memoryStorage();
    saveChecklist(s, "a.bsx", saved);
    for (const k of Array.from({ length: s.length }, (_, i) => s.key(i)!)) {
      if (k.includes("a.bsx")) s.setItem(k, "{not json");
    }
    expect(loadSaved(s, "a.bsx")).toBeNull();
  });

  it("drops line entries that are not valid", () => {
    const s = memoryStorage();
    saveChecklist(s, "a.bsx", {
      ...saved,
      state: {
        ok: { have: "2", complete: false },
        letters: { have: "2x", complete: false } as never,
        shape: "nope" as never,
      },
    });
    expect(loadSaved(s, "a.bsx")?.state).toEqual({ ok: { have: "2", complete: false } });
  });

  it("survives storage that throws (private mode, quota)", () => {
    const fail = () => {
      throw new Error("denied");
    };
    const broken: Storage = {
      length: 0,
      clear: fail,
      getItem: fail,
      key: fail,
      removeItem: fail,
      setItem: fail,
    };
    expect(() => saveChecklist(broken, "a.bsx", saved)).not.toThrow();
    expect(loadSaved(broken, "a.bsx")).toBeNull();
    expect(loadLastFile(broken)).toBeNull();
  });
});
