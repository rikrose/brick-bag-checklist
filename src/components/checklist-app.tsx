import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { type Bag, type BsxLine, BsxParseError, parseBsx } from "#/lib/bsx";
import { type ChecklistState, setHave, toggleComplete } from "#/lib/checklist";
import { type ElementIndex, elementInfoFor, parseSetNumber } from "#/lib/elements";
import { cacheLookup, mapStore, storageStore } from "#/lib/lookup-cache";
import { clearLastFile, loadLastFile, loadSaved, saveChecklist } from "#/lib/storage";

import type { PendingJump } from "./checklist/bag-section";
import { BagList } from "./checklist/bag-list";
import { pieceCount } from "./checklist/format";
import { InventoryCard } from "./checklist/inventory-card";
import { MissingList } from "./checklist/missing-list";
import { scrollToBag, scrollToLine } from "./checklist/scroll";
import type { LookupStatus } from "./checklist/set-lookup-form";
import { AppHeader } from "./layout/app-header";

export interface ChecklistAppProps {
  /** Where progress is saved. Defaults to window.localStorage; null disables saving. */
  storage?: Storage | null;
  /** Looks up LEGO element IDs for a set (the route passes the Rebrickable server function). */
  lookupElements: (setNum: string) => Promise<ElementIndex>;
}

function browserStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function ChecklistApp({ storage: storageProp, lookupElements }: ChecklistAppProps) {
  const [storage, setStorage] = useState<Storage | null>(storageProp ?? null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [xml, setXml] = useState("");
  const [bags, setBags] = useState<Bag[]>([]);
  const [state, setState] = useState<ChecklistState>({});
  const [setNum, setSetNum] = useState("");
  const [elements, setElements] = useState<ElementIndex | undefined>(undefined);
  const [lookup, setLookup] = useState<LookupStatus>({ status: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [openBags, setOpenBags] = useState<string[]>([]);
  const [pendingJump, setPendingJump] = useState<PendingJump | null>(null);
  const lookupRun = useRef(0);
  const storageRef = useRef<Storage | null>(storage);

  // One Rebrickable call per set, ever: cached in memory and in browser storage by set number,
  // shared across file names, and concurrent requests for the same set share one call.
  const cachedLookup = useMemo(() => {
    const memory = mapStore();
    return cacheLookup(lookupElements, {
      get: (k) => (storageRef.current ? storageStore(storageRef.current).get(k) : memory.get(k)),
      set: (k, v) => {
        memory.set(k, v);
        if (storageRef.current) storageStore(storageRef.current).set(k, v);
      },
    });
  }, [lookupElements]);

  const runLookup = useCallback(
    async (num: string) => {
      const run = ++lookupRun.current;
      setLookup({ status: "loading", setNum: num });
      try {
        const index = await cachedLookup(num);
        if (run !== lookupRun.current) return;
        setElements(index);
        setLookup({ status: "done", setNum: num });
      } catch (e) {
        if (run !== lookupRun.current) return;
        setLookup({
          status: "error",
          message: e instanceof Error ? e.message : "Component number lookup failed.",
        });
      }
    },
    [cachedLookup],
  );

  const openInventory = useCallback(
    (name: string, text: string, store: Storage | null) => {
      const parsed = parseBsx(text);
      const saved = store ? loadSaved(store, name) : null;
      lookupRun.current++;
      setBags(parsed);
      setXml(text);
      setFileName(name);
      setState(saved?.state ?? {});
      setError(null);
      setOpenBags([]);
      setPendingJump(null);
      const num = saved?.setNum || parseSetNumber(name) || "";
      setSetNum(num);
      setElements(saved?.elements);
      if (saved?.elements) setLookup({ status: "done", setNum: num });
      else if (num) void runLookup(num);
      else setLookup({ status: "idle" });
    },
    [runLookup],
  );

  // Client only: pick up storage and reopen the last file.
  useEffect(() => {
    const store = storageProp === undefined ? browserStorage() : storageProp;
    storageRef.current = store;
    setStorage(store);
    if (!store) return;
    const last = loadLastFile(store);
    const saved = last ? loadSaved(store, last) : null;
    if (last && saved) {
      try {
        openInventory(last, saved.xml, store);
      } catch {
        // Saved inventory no longer parses; start fresh.
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  // Save progress, keyed by file name.
  useEffect(() => {
    if (!storage || !fileName) return;
    saveChecklist(storage, fileName, { xml, state, setNum, elements });
  }, [storage, fileName, xml, state, setNum, elements]);

  const onFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      try {
        openInventory(file.name, await file.text(), storage);
      } catch (e) {
        setError(
          e instanceof BsxParseError
            ? `${e.message} Expected a BrickStore .bsx file.`
            : "Could not read that file as a BrickStore inventory.",
        );
      }
    },
    [openInventory, storage],
  );

  // Back to the first-visit screen (e.g. to show someone new how it works). Progress for the
  // file stays saved under its name, so opening it again resumes where it was left.
  const onClear = useCallback(() => {
    lookupRun.current++;
    if (storage) clearLastFile(storage);
    setFileName(null);
    setXml("");
    setBags([]);
    setState({});
    setSetNum("");
    setElements(undefined);
    setLookup({ status: "idle" });
    setError(null);
    setOpenBags([]);
    setPendingJump(null);
  }, [storage]);

  const onHave = useCallback(
    (line: BsxLine, value: string) => setState((s) => setHave(s, line, value)),
    [],
  );
  const onComplete = useCallback(
    (line: BsxLine, complete: boolean) => setState((s) => toggleComplete(s, line, complete)),
    [],
  );

  const onShow = useCallback((line: BsxLine) => {
    setOpenBags((open) => (open.includes(line.bag) ? open : [...open, line.bag]));
    setPendingJump({ bag: line.bag, run: () => scrollToLine(line.key) });
  }, []);

  // Closes the bag and opens the next. Once the next has finished opening (so the page has
  // stopped changing height), scroll the finished bag's header near the top: the reader sees it
  // closed and the next one open below it. After the last bag there is nothing to wait for.
  const onNext = useCallback(
    (bag: Bag) => {
      const next = bags[bags.indexOf(bag) + 1];
      setOpenBags((open) => {
        const rest = open.filter((name) => name !== bag.name);
        return next && !rest.includes(next.name) ? [...rest, next.name] : rest;
      });
      if (next) setPendingJump({ bag: next.name, run: () => scrollToBag(bag.name) });
      else scrollToBag(bag.name);
    },
    [bags],
  );

  const onJumped = useCallback(() => setPendingJump(null), []);

  const totalPieces = useMemo(() => pieceCount(bags.flatMap((b) => b.lines)), [bags]);
  const matched = useMemo(() => {
    const lines = bags.flatMap((b) => b.lines);
    return {
      found: lines.filter((l) => elementInfoFor(elements, l)?.elementIds.length).length,
      total: lines.length,
    };
  }, [bags, elements]);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-8">
      <AppHeader />
      <InventoryCard
        fileName={fileName}
        error={error}
        bagCount={bags.length}
        totalPieces={totalPieces}
        onFile={(file) => void onFile(file)}
        setNum={setNum}
        lookup={lookup}
        matched={matched}
        onSetNumChange={setSetNum}
        onLookup={(num) => void runLookup(num)}
        onClear={onClear}
      />
      {bags.length > 0 && (
        <>
          <BagList
            key={fileName}
            bags={bags}
            elements={elements}
            state={state}
            openBags={openBags}
            onOpenBagsChange={setOpenBags}
            onHave={onHave}
            onComplete={onComplete}
            onNext={onNext}
            pendingJump={pendingJump}
            onJumped={onJumped}
          />
          <MissingList bags={bags} elements={elements} state={state} onShow={onShow} />
        </>
      )}
    </main>
  );
}
