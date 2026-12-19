import type { Bag, BsxLine } from "./bsx";

export interface LineState {
  /** Raw field value: empty, or digits only. */
  have: string;
  complete: boolean;
}

export type ChecklistState = Readonly<Record<string, LineState>>;

const EMPTY: LineState = { have: "", complete: false };
const DIGITS = /^[0-9]*$/;

export function isValidHave(value: string): boolean {
  return DIGITS.test(value);
}

export function getLineState(state: ChecklistState, key: string): LineState {
  return state[key] ?? EMPTY;
}

/** Update the Have field. Invalid input is ignored; a value other than the bag quantity clears Complete. */
export function setHave(state: ChecklistState, line: BsxLine, value: string): ChecklistState {
  if (!isValidHave(value)) return state;
  const prev = getLineState(state, line.key);
  const complete = prev.complete && value !== "" && Number(value) === line.qty;
  return { ...state, [line.key]: { have: value, complete } };
}

/** Checking Complete fills Have with the bag quantity; unchecking leaves Have as it is. */
export function toggleComplete(
  state: ChecklistState,
  line: BsxLine,
  complete: boolean,
): ChecklistState {
  const prev = getLineState(state, line.key);
  return {
    ...state,
    [line.key]: complete
      ? { have: String(line.qty), complete: true }
      : { ...prev, complete: false },
  };
}

export interface MissingItem {
  line: BsxLine;
  have: number;
  missing: number;
}

export interface MissingSummary {
  total: number;
  items: MissingItem[];
}

/** Missing = bag quantity − Have, for every line where Have has been filled in. */
export function computeMissing(bags: readonly Bag[], state: ChecklistState): MissingSummary {
  const items: MissingItem[] = [];
  let total = 0;
  for (const bag of bags) {
    for (const line of bag.lines) {
      const { have } = getLineState(state, line.key);
      if (have === "") continue;
      const haveNum = Number(have);
      const missing = Math.max(0, line.qty - haveNum);
      if (missing === 0) continue;
      items.push({ line, have: haveNum, missing });
      total += missing;
    }
  }
  return { total, items };
}

export type BagStatusKind = "not-started" | "in-progress" | "complete" | "missing";

export interface BagStatus {
  kind: BagStatusKind;
  /** Lines that are ticked Complete or have a Have value. */
  checked: number;
  total: number;
  /** Pieces short across the bag's checked lines. */
  missing: number;
}

/**
 * A line counts as checked when it is ticked Complete or Have is filled in.
 * - not-started: no line checked
 * - in-progress: some lines checked, not all
 * - complete: every line checked, nothing missing
 * - missing: every line checked, at least one piece short
 */
export function getBagStatus(bag: Bag, state: ChecklistState): BagStatus {
  let checked = 0;
  let missing = 0;
  for (const line of bag.lines) {
    const { have, complete } = getLineState(state, line.key);
    if (complete) {
      checked++;
    } else if (have !== "") {
      checked++;
      missing += Math.max(0, line.qty - Number(have));
    }
  }
  const total = bag.lines.length;
  const kind: BagStatusKind =
    checked === 0
      ? "not-started"
      : checked < total
        ? "in-progress"
        : missing > 0
          ? "missing"
          : "complete";
  return { kind, checked, total, missing };
}
