import { type ShownWords, shownWords } from "dalbo-brands";
import { storesSaid } from "#src/facts/storesSaid.ts";
import type { Where } from "dalbo-store-interface";
import type { Writing } from "./storeFault.contract.ts";
import type { Trouble } from "./trouble.contract.ts";

/** A store's fault in dalbo's own words: what was wrong, where it was, and what came of the write (slice-033d2, Designs 1 to 3). */

type Fault = Extract<Trouble, { readonly is: "store-fault" }>;
type Has = Writing["stores"][number]["has"];

/** Where it was, as a sentence goes on with it; null where the store's name has said it, or it can't be told. */
const placeSaid = (where: Where): ShownWords | null => {
  switch (where.is) {
    case "database":
      if (where.of === null) return null;
      return shownWords(`${where.making ? "making" : "in"} ${where.of}'s database`);
    case "secret":
      return shownWords(`in ${where.of ?? "the group"}'s secret`);
    case "evolu-folder":
      return shownWords("in Evolu's folder");
    case "file":
      return shownWords(`in ${where.file}`);
  }
};

/** Stores that haven't what was being written: each with how many it lacked where that wasn't all there were, as in `facts copy` (cl-vk7/812). */
const lackingSaid = ({ rows, stores }: Writing): ShownWords => {
  const all = rows.reduce((sum, { many }) => sum + many, 0);
  if (stores.every(({ lacked }) => lacked === all))
    return storesSaid(stores.map((each) => each.store));
  const each = stores.map(({ store, lacked }) =>
    lacked === all ? store : `${store}, which lacked ${String(lacked)} of them`,
  );
  return shownWords(each.join(", and "));
};

/** What each store has of what was being written. Null says no row was decided: a read, or a write refused before it began. */
export const outcomeSaid = (writing: Writing | null): ShownWords => {
  if (writing === null) return shownWords("nothing was written");
  const withIt = (has: Has) => writing.stores.filter((each) => each.has === has);
  const [kept, not, perhaps] = [withIt("kept"), withIt("not-kept"), withIt("perhaps")];
  if (kept.length + perhaps.length === 0) return shownWords("nothing was kept");
  const parts = [
    kept.length === 0 ? null : `kept in ${storesSaid(kept.map(({ store }) => store))}`,
    kept.length === 0 || not.length === 0
      ? null
      : `not in ${lackingSaid({ ...writing, stores: not })}`,
    perhaps.length === 0 ? null : `${storesSaid(perhaps.map(({ store }) => store))} may have it`,
  ].filter((part) => part !== null);
  return shownWords(parts.join(", and "));
};

/** The whole of it: which store, what was wrong, where, and what came of the write. An older dalbo's says no more than it had. */
export const faultSaid = ({ stores, problem, message, where, writing }: Fault): ShownWords => {
  // a log's line says which log
  const place =
    where === undefined || where === null || problem.is === "log-line" ? null : placeSaid(where);
  const at = place === null ? "" : `, ${place}`;
  const outcome = writing === undefined ? "" : `; ${outcomeSaid(writing)}`;
  return shownWords(`${storesSaid(stores)}: ${message}${at}${outcome}`);
};
