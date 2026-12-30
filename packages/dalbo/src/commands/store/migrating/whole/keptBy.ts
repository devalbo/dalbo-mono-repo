import { timestampSchema } from "dalbo-facts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import type { KeptRun } from "#src/facts/migrating/migrateKept.ts";
import type { Going } from "./going.ts";

/** What a run of `facts migrate` keeps before any store is changed (slice-062h, Design 3, its step 4). */

/** Every store at this dalbo's newest, and those that were lost, by the run that stopped too. */
export const keptBy = ({ ctx }: UnderAll, { all, left: { by, kept }, plan }: Going): KeptRun => {
  const lost = new Set([...(kept?.lost ?? []), ...plan.lost.map(({ of: { store } }) => store)]);
  return {
    at: timestampSchema.parse(new Date(ctx.now()).toISOString()),
    runner: by.runner,
    migration: by.migration,
    labelsBlob: by.labelsBlob,
    to: all.flatMap(({ entry: { type: store } }) =>
      ctx.facts.known.slice(-1).map(({ name: version }) => ({ store, version })),
    ),
    lost: [...lost],
    rows: plan.found,
  };
};
