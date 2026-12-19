import type { ElementIndex } from "./elements";

/**
 * Rebrickable is asked once per *set*: one response holds every part in the set, and every
 * line in every bag reads from it. This cache makes sure the same set is never fetched twice:
 * results are kept by set number, and concurrent requests for the same set share one call.
 */

export interface LookupStore {
  get(setNum: string): ElementIndex | undefined;
  set(setNum: string, index: ElementIndex): void;
}

export type Lookup = (setNum: string) => Promise<ElementIndex>;

export function mapStore(): LookupStore {
  const m = new Map<string, ElementIndex>();
  return { get: (k) => m.get(k), set: (k, v) => void m.set(k, v) };
}

const PREFIX = "bag-checklist:set:";

/** Persists looked-up sets in browser storage, shared by every file of the same set. */
export function storageStore(storage: Storage): LookupStore {
  return {
    get(setNum) {
      try {
        const raw = storage.getItem(PREFIX + setNum);
        if (!raw) return undefined;
        const parsed: unknown = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? (parsed as ElementIndex) : undefined;
      } catch {
        return undefined;
      }
    },
    set(setNum, index) {
      try {
        storage.setItem(PREFIX + setNum, JSON.stringify(index));
      } catch {
        // Storage full or unavailable: the in-memory copy still prevents repeat calls.
      }
    },
  };
}

export function cacheLookup(lookup: Lookup, store: LookupStore): Lookup {
  const memory = new Map<string, ElementIndex>();
  const inFlight = new Map<string, Promise<ElementIndex>>();

  return (setNum) => {
    const known = memory.get(setNum) ?? store.get(setNum);
    if (known) {
      memory.set(setNum, known);
      return Promise.resolve(known);
    }
    const pending = inFlight.get(setNum);
    if (pending) return pending;

    const request = lookup(setNum).then(
      (index) => {
        memory.set(setNum, index);
        store.set(setNum, index);
        inFlight.delete(setNum);
        return index;
      },
      (error: unknown) => {
        inFlight.delete(setNum); // failures are not cached, so a later request can retry
        throw error;
      },
    );
    inFlight.set(setNum, request);
    return request;
  };
}
