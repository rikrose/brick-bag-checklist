import { describe, expect, it, vi } from "vite-plus/test";

import type { ElementIndex } from "./elements";
import { cacheLookup, mapStore, storageStore } from "./lookup-cache";

const index: ElementIndex = { "2456|1": { elementIds: ["4181142"], name: "Brick 2 x 6" } };

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("cacheLookup", () => {
  it("makes one call when the same set is requested repeatedly", async () => {
    const lookup = vi.fn(async () => index);
    const cached = cacheLookup(lookup, mapStore());
    await cached("21318-1");
    await cached("21318-1");
    await cached("21318-1");
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it("shares one in-flight call between concurrent requests", async () => {
    const d = deferred<ElementIndex>();
    const lookup = vi.fn(() => d.promise);
    const cached = cacheLookup(lookup, mapStore());
    const a = cached("21318-1");
    const b = cached("21318-1");
    d.resolve(index);
    expect(await a).toBe(index);
    expect(await b).toBe(index);
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it("calls once per distinct set", async () => {
    const lookup = vi.fn(async (_setNum: string) => index);
    const cached = cacheLookup(lookup, mapStore());
    await Promise.all([cached("21318-1"), cached("10294-1"), cached("21318-1")]);
    expect(lookup.mock.calls.map((c) => c[0])).toEqual(["21318-1", "10294-1"]);
  });

  it("does not cache failures, so a later request can retry", async () => {
    const lookup = vi
      .fn<(s: string) => Promise<ElementIndex>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(index);
    const cached = cacheLookup(lookup, mapStore());
    await expect(cached("21318-1")).rejects.toThrow("offline");
    await expect(cached("21318-1")).resolves.toBe(index);
    expect(lookup).toHaveBeenCalledTimes(2);
  });

  it("persists results in browser storage across page loads", async () => {
    const storage = window.localStorage;
    storage.clear();
    const lookup = vi.fn(async () => index);
    await cacheLookup(lookup, storageStore(storage))("21318-1");
    const fresh = cacheLookup(lookup, storageStore(storage));
    expect(await fresh("21318-1")).toEqual(index);
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it("treats corrupt stored data as a cache miss", async () => {
    const storage = window.localStorage;
    storage.clear();
    const store = storageStore(storage);
    store.set("21318-1", index);
    for (let i = 0; i < storage.length; i++) storage.setItem(storage.key(i)!, "{bad");
    const lookup = vi.fn(async () => index);
    await cacheLookup(lookup, store)("21318-1");
    expect(lookup).toHaveBeenCalledTimes(1);
  });
});
