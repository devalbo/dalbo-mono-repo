import type { Migration } from "dalbo-store-interface";
import { storeWithList, VERSION_1, VERSION_4 } from "../../shared-test/index.ts";
import { emptyPlace, type Place } from "./madeFile.ts";

/** Stores with a list of migrations in them, and the lists. */

/** Version 1's five, its first four, and this dalbo's own. */
export const LISTS: Readonly<Record<"five" | "four" | "own", readonly Migration[]>> = {
  five: VERSION_1,
  four: VERSION_1.slice(0, 4),
  own: VERSION_4,
};

/** A file with the four in it, closed. */
export const fileOfFour = (): Place => {
  const place = emptyPlace();
  storeWithList(place.file, LISTS.four);
  return place;
};
