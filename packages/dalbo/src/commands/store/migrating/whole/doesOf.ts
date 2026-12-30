import { shownWords } from "dalbo-brands";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import type { RunDoes } from "#src/facts/migrating/workedOut/broughtInOrder.ts";
import type { Going } from "./going.ts";
import { keptBy } from "./keptBy.ts";
import { type MadeWhole, madeWholeBy } from "./madeWholeBy.ts";
import { inPlaceOf } from "./olderLeft.ts";
import type { Steps } from "./steps.ts";
import { versionsBy } from "./versions.ts";

/** What a run of `facts migrate` does round the stores, each step named as it's done (slice-062h, Design 3, its steps 4 to 7). */

/** What it does, and what came of making them whole, once that's done. */
export interface Does {
  readonly does: RunDoes;
  readonly whole: ReadonlySet<MadeWhole>;
}

const backsUp =
  ({ ctx, place, where }: UnderAll, { all }: Going, steps: Steps): RunDoes["backUp"] =>
  async (store) => {
    const own = inPlaceOf(all).find(({ entry }) => entry.type === store);
    if (own === undefined) return;
    const of = { repo: place.repo, id: where.repo, store: own.entry.type };
    const path = await steps.doing("backing up", () =>
      ctx.facts.backUp(where.folder, of, ctx.now()),
    );
    steps.backedUp(store, path);
  };

/** What was kept taken away, an older dalbo's file of each store too. */
const forgets = async ({ ctx, where }: UnderAll, { all }: Going): Promise<void> => {
  const { rewriteFiles, migrateFile } = ctx.facts;
  for (const { entry } of inPlaceOf(all)) await rewriteFiles.forget(where.folder, entry.type);
  await migrateFile.forget(where.folder);
};

export const doesOf = (under: UnderAll, going: Going, steps: Steps): Does => {
  const { putBack, version } = versionsBy(under, going.all, steps);
  const whole = new Set<MadeWhole>();
  const makesWhole = async (step: Parameters<Steps["doing"]>[0]): Promise<void> => {
    const made = await steps.doing(step, () => madeWholeBy(under, going));
    whole.add(made);
  };
  const does: RunDoes = {
    keep: async () => {
      await putBack();
      await steps.doing(shownWords("keeping what they're brought to"), () =>
        under.ctx.facts.migrateFile.keep(under.where.folder, keptBy(under, going)),
      );
      steps.begun();
    },
    backUp: backsUp(under, going, steps),
    fill: () => makesWhole(shownWords("filling what was lost")),
    version,
    // Filling a lost one has seen to them.
    notes: () =>
      whole.size > 0
        ? Promise.resolve()
        : makesWhole(shownWords("the notes of writes that were stopped")),
    forget: () => steps.doing(shownWords("taking away what was kept"), () => forgets(under, going)),
  };
  return { does, whole };
};
