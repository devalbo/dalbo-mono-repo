import type { SeveralKeptWhole } from "dalbo-store-interface";
import { isNotTheStores } from "#src/commands/copying/filling.ts";
import { JUST_BUILT } from "#src/commands/store/judged.ts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import type { Going } from "./going.ts";

/** The stores made whole at the end of a run of `facts migrate` (slice-062h, Design 3, its steps 5 and 6). */

export type MadeWhole = Awaited<ReturnType<SeveralKeptWhole["madeWhole"]>>;

/** Each given what it lacks yet, a lost one made again, and the notes of stopped writes seen to: as `facts copy` does it. */
export const madeWholeBy = (
  { ctx, place: { me: author, relay }, where: { folder }, hold: held, set }: UnderAll,
  { plan }: Pick<Going, "plan">,
): Promise<MadeWhole> => {
  const judged = madeStoreOf(folder, set);
  const missing = plan.lost.map(({ store }) => store);
  const as = { author, relay, held, stillCurrent: JUST_BUILT, isNotTheStores };
  return ctx.facts.wholeOf({ judged, missing, ...as }).madeWhole(author);
};
