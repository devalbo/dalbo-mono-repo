import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import { unreleasedRefusal } from "#src/commands/store/refusals.ts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import { stuckRefused, twoAuthorsRefused } from "#src/commands/store/refusing/planRefused.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import { type MigratePlan, migratePlan } from "#src/facts/migrating/workedOut/migratePlan.ts";
import { allStand, type Stands } from "./allStand.ts";
import { type LeftBefore, leftBefore } from "./leftBefore.ts";
import type { Steps } from "./steps.ts";

/** What a run of `facts migrate` goes by, worked out before anything is changed (slice-062h, Design 3, its steps 1 to 3). */

/** How each store stood, what was left, and what they're all brought to. */
export interface Going {
  readonly all: readonly Stands[];
  readonly left: LeftBefore;
  readonly plan: MigratePlan;
}

/** What every store is brought to; or the refusal of what no run can work out. */
const planned = async (
  { ctx, place: { me: runner }, where: { folder }, hold: held, set }: UnderAll,
  { kept, before, by }: LeftBefore,
  steps: Steps,
): Promise<CommandResult<MigratePlan>> => {
  const { holds, recordsFolder } = madeStoreOf(folder, set);
  const stores = ctx.facts
    .storesToMigrate({ folder, holds, recordsFolder, held })
    .map((each) => steps.over(each));
  const plan = await migratePlan({ stores, before, kept: kept?.rows ?? null, by, runner });
  if (plan.is === "two-authors") return twoAuthorsRefused(plan, folder);
  const stuck = stuckRefused(plan.each);
  return stuck.success ? succeeded(plan) : stuck;
};

export const goingBy = async (under: UnderAll, steps: Steps): Promise<CommandResult<Going>> => {
  const stands = await allStand(under);
  if (!stands.success) return stands;
  const { data: all } = stands;
  // A dalbo that isn't released brings up no shared store, and is told before any is read (slice-003a2c, Design 4).
  const unreleased = all.some(({ isOlder }) => isOlder)
    ? await unreleasedOn(under.ctx, under.where.folder, under.where.repo)
    : null;
  if (unreleased !== null) return unreleasedRefusal(unreleased);
  const found = await leftBefore(under, all);
  if (!found.success) return found;
  const { data: left } = found;
  const plan = await planned(under, left, steps);
  return plan.success ? succeeded({ all, left, plan: plan.data }) : plan;
};
