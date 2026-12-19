import { createServerFn } from "@tanstack/react-start";
import { ENV } from "varlock/env";

import { type ElementIndex, buildElementIndex, fetchSetParts } from "#/lib/elements";
import { cacheLookup, mapStore } from "#/lib/lookup-cache";

const SET_NUM = /^[0-9A-Za-z]+-[0-9]+$/;

// Server-side cache: each set is fetched from Rebrickable at most once per server instance
// (per Worker isolate in production).
const lookupSet = cacheLookup(
  // varlock validates REBRICKABLE_API_KEY against .env.schema at startup, so it is set here.
  async (setNum) => buildElementIndex(await fetchSetParts(setNum, ENV.REBRICKABLE_API_KEY)),
  mapStore(),
);

/** Runs on the server so the Rebrickable API key never reaches the browser. */
export const getSetElements = createServerFn({ method: "GET" })
  .validator((setNum: string) => {
    if (typeof setNum !== "string" || !SET_NUM.test(setNum)) {
      throw new Error("Set number should look like 21318-1.");
    }
    return setNum;
  })
  .handler(async ({ data }): Promise<ElementIndex> => lookupSet(data));
