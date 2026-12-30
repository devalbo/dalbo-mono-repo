import type { FactId, HeldStore } from "dalbo-facts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import type { NotTaken } from "#src/facts/migrating/workedOut/eachGets.ts";
import type { LostPlan } from "#src/facts/migrating/workedOut/migratePlan.ts";

/** What a run of `facts migrate` couldn't give a store, and whether a stopped write's note says why it's not there (slice-062h, Design 9). */

export interface LeftRow extends NotTaken {
  readonly store: HeldStore;
  /** A note explains it, so its author's next write finishes it and other commands go on. */
  readonly isNoted: boolean;
}

/** Each row that's left, asked of the notes once the run has seen to them. */
export const leftIn = async (
  { ctx, where }: Pick<UnderAll, "ctx" | "where">,
  plans: readonly LostPlan[],
): Promise<readonly LeftRow[]> => {
  if (plans.every(({ left }) => left.length === 0)) return [];
  const ended = await ctx.facts.writeNotesIn(where.folder).notes.ended();
  const lacking = ended.flatMap((one) => (one.is === "note" ? one.note.lacking : []));
  const isNoted = (id: FactId, store: HeldStore): boolean =>
    lacking.some(({ row, notIn }) => row.id === id && notIn === store);
  return plans.flatMap(({ of: { store }, left }) =>
    left.map((one) => ({ ...one, store, isNoted: isNoted(one.row.id, store) })),
  );
};
