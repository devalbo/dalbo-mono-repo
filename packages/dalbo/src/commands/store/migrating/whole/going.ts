import { type CommandResult, succeeded } from "#src/commands/result.ts";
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

/** Every store current and with every row it can have, and no run that stopped: there's nothing to do. */
export const isAllDone = ({ all, left, plan }: Going): boolean =>
  left.kept === null &&
  all.every(({ isLost, isOlder }) => !isLost && !isOlder) &&
  plan.each.every(({ gone, rows }) => gone.length + rows.length === 0);

/** What every store is brought to; or the refusal of what no run can work out. */
const planned = async (
  { ctx, where: { folder }, hold: held, set }: UnderAll,
  { kept, before, by }: LeftBefore,
  steps: Steps,
): Promise<CommandResult<MigratePlan>> => {
  const { holds, jsonRoot } = madeStoreOf(folder, set);
  const stores = ctx.facts
    .storesToMigrate({ folder, holds, jsonRoot, held })
    .map((each) => steps.over(each));
  const plan = await migratePlan({ stores, before, kept: kept?.rows ?? null, by });
  if (plan.is === "two-authors") return twoAuthorsRefused(plan, folder);
  const stuck = stuckRefused(plan.each);
  return stuck.success ? succeeded(plan) : stuck;
};

export const goingBy = async (under: UnderAll, steps: Steps): Promise<CommandResult<Going>> => {
  const stands = await allStand(under);
  if (!stands.success) return stands;
  const { data: all } = stands;
  const found = await leftBefore(under, all);
  if (!found.success) return found;
  const { data: left } = found;
  const plan = await planned(under, left, steps);
  return plan.success ? succeeded({ all, left, plan: plan.data }) : plan;
};
