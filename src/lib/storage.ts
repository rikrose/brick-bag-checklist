import type { ChecklistState, LineState } from "./checklist";
import { isValidHave } from "./checklist";
import type { ElementIndex } from "./elements";

/** Everything needed to reopen a checklist: the inventory itself plus progress. */
export interface SavedChecklist {
  xml: string;
  state: ChecklistState;
  setNum: string;
  elements?: ElementIndex;
}

const PREFIX = "bag-checklist:file:";
const LAST_FILE = "bag-checklist:last-file";
const VERSION = 1;

function isLineState(v: unknown): v is LineState {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as LineState).have === "string" &&
    isValidHave((v as LineState).have) &&
    typeof (v as LineState).complete === "boolean"
  );
}

export function saveChecklist(storage: Storage, fileName: string, data: SavedChecklist): void {
  try {
    storage.setItem(PREFIX + fileName, JSON.stringify({ version: VERSION, ...data }));
    storage.setItem(LAST_FILE, fileName);
  } catch {
    // Storage full or unavailable: progress just isn't persisted.
  }
}

export function loadSaved(storage: Storage, fileName: string): SavedChecklist | null {
  try {
    const raw = storage.getItem(PREFIX + fileName);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedChecklist> & { version?: number };
    if (parsed.version !== VERSION || typeof parsed.xml !== "string") return null;
    const state: Record<string, LineState> = {};
    for (const [key, value] of Object.entries(parsed.state ?? {})) {
      if (isLineState(value)) state[key] = { have: value.have, complete: value.complete };
    }
    return {
      xml: parsed.xml,
      state,
      setNum: typeof parsed.setNum === "string" ? parsed.setNum : "",
      ...(parsed.elements && typeof parsed.elements === "object"
        ? { elements: parsed.elements }
        : {}),
    };
  } catch {
    return null;
  }
}

/** Forgets which file was open, so the next visit starts empty. Saved progress is kept. */
export function clearLastFile(storage: Storage): void {
  try {
    storage.removeItem(LAST_FILE);
  } catch {
    // Storage unavailable: nothing to clear.
  }
}

export function loadLastFile(storage: Storage): string | null {
  try {
    return storage.getItem(LAST_FILE) || null;
  } catch {
    return null;
  }
}
