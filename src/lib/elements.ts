import type { BsxLine } from "./bsx";

/**
 * LEGO element IDs ("component numbers", e.g. 4181142 = part 2456 in White) are not in .bsx files.
 * We get them from Rebrickable's inventory for the set, which records the exact elements used.
 */

/** Subset of a Rebrickable `/lego/sets/{set_num}/parts/` result we rely on. */
export interface RebrickableSetPart {
  part: {
    part_num: string;
    name: string;
    external_ids?: { BrickLink?: string[] };
  };
  color: {
    id: number;
    name: string;
    external_ids?: { BrickLink?: { ext_ids?: number[] } };
  };
  element_id: string | null;
  quantity: number;
  is_spare: boolean;
}

export interface ElementInfo {
  elementIds: string[];
  name: string;
}

/** Keyed by `${bricklinkPartId}|${bricklinkColorId}`. */
export type ElementIndex = Record<string, ElementInfo>;

export class RebrickableError extends Error {
  override name = "RebrickableError";
}

const indexKey = (itemId: string, colorId: number) => `${itemId}|${colorId}`;

/** Find a set number such as 21318 or 10294-2 in a file name; the variant defaults to -1. */
export function parseSetNumber(fileName: string): string | null {
  const m = /(?:^|[^0-9a-z])(\d{4,7})(?:-(\d{1,2}))?(?![0-9a-z])/i.exec(fileName);
  return m ? `${m[1]}-${m[2] ?? "1"}` : null;
}

export function buildElementIndex(parts: readonly RebrickableSetPart[]): ElementIndex {
  const index: ElementIndex = {};
  for (const p of parts) {
    const partIds = p.part.external_ids?.BrickLink?.length
      ? p.part.external_ids.BrickLink
      : [p.part.part_num];
    const colorIds = p.color.external_ids?.BrickLink?.ext_ids ?? [];
    for (const partId of partIds) {
      for (const colorId of colorIds) {
        const key = indexKey(partId, colorId);
        const entry = (index[key] ??= { elementIds: [], name: p.part.name });
        if (p.element_id && !entry.elementIds.includes(p.element_id)) {
          entry.elementIds.push(p.element_id);
        }
      }
    }
  }
  return index;
}

export function elementInfoFor(
  index: ElementIndex | undefined,
  line: Pick<BsxLine, "itemId" | "colorId">,
): ElementInfo | undefined {
  return index?.[indexKey(line.itemId, line.colorId)];
}

const API = "https://rebrickable.com/api/v3/lego/sets";

/** Fetch every part (including minifig parts and spares) in a set from the Rebrickable API. */
export async function fetchSetParts(
  setNum: string,
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
): Promise<RebrickableSetPart[]> {
  const parts: RebrickableSetPart[] = [];
  let url: string | null =
    `${API}/${encodeURIComponent(setNum)}/parts/?inc_part_details=1&inc_color_details=1&inc_minifig_parts=1&page_size=1000`;
  while (url) {
    let res: Response;
    try {
      res = await fetchImpl(url, {
        headers: { Authorization: `key ${apiKey}`, Accept: "application/json" },
      });
    } catch {
      throw new RebrickableError("Could not reach Rebrickable. Check your internet connection.");
    }
    if (res.status === 404) throw new RebrickableError(`Set ${setNum} not found on Rebrickable.`);
    if (res.status === 401 || res.status === 403) {
      throw new RebrickableError("Rebrickable rejected the API key (REBRICKABLE_API_KEY).");
    }
    if (!res.ok) throw new RebrickableError(`Rebrickable request failed (HTTP ${res.status}).`);
    const body = (await res.json()) as { next: string | null; results: RebrickableSetPart[] };
    parts.push(...body.results);
    url = body.next;
  }
  return parts;
}
