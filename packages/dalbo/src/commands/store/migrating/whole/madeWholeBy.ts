import { isNotTheStores } from "#src/commands/copying/filling.ts";
import { JUST_BUILT } from "#src/commands/store/judged.ts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import type { Going } from "./going.ts";

/** The stores made whole at the end of a run of `facts migrate` (slice-062h, Design 3, its steps 5 and 6). */

/** Each given what it lacks yet, a lost one made again, and the notes of stopped writes seen to: as `facts copy` does it. */
export const madeWholeBy = async (
  { ctx, place: { me: author, relay }, where: { folder }, hold: held, set }: UnderAll,
  { plan }: Pick<Going, "plan">,
): Promise<void> => {
  const judged = madeStoreOf(folder, set);
  const missing = plan.lost.map(({ of: { store } }) => store);
  const tooBig = [...plan.each, ...plan.lost].flatMap(({ of: { store }, left }) =>
    left.filter(({ why }) => why === "too-big").map(({ row: { id } }) => ({ store, id })),
  );
  const as = { author, relay, held, stillCurrent: JUST_BUILT, isNotTheStores };
  await ctx.facts.wholeOf({ judged, missing, tooBig, ...as }).madeWhole(author);
};
