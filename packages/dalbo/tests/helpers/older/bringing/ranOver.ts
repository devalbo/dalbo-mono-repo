import type { Agent, HeldStore, Rewrite } from "dalbo-facts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { broughtInOrder } from "#src/facts/migrating/workedOut/broughtInOrder.ts";
import {
  type MigratePlan,
  migratePlan,
  type PlannedFrom,
} from "#src/facts/migrating/workedOut/migratePlan.ts";

/** Real stores brought up as a run of `facts migrate` brings them, with no config and no backup of their own (slice-062h, Design 3). */

export const nothing = (): Promise<void> => Promise.resolve();

/** What came of it: whose part was opened or made, and each old id's new one. */
export interface RanOver extends Pick<Rewrite, "ids"> {
  readonly authors: readonly Agent[];
}

/** What the run keeps, and takes away. */
export interface KeepsRun {
  readonly keep: (plan: MigratePlan) => Promise<void>;
  readonly forget: () => Promise<void>;
}

const planned = async (from: PlannedFrom): Promise<MigratePlan> => {
  const plan = await migratePlan(from);
  if (plan.is !== "plan") throw new Error("no row is in two stores as two authors'");
  // The command refuses these before anything is kept: `stuckRefused`.
  const [stuck] = plan.each.flatMap((one) => one.stuck);
  if (stuck !== undefined) throw new Error(`stuck: ${stuck.why}`);
  return plan;
};

/** `stores` gone over in one run, each of them older, and what's kept of it done by `keeps`. */
export const allRanOver = async (
  stores: readonly StoreToMigrate[],
  from: Omit<PlannedFrom, "stores" | "runner">,
  keeps: KeepsRun,
): Promise<RanOver> => {
  const { runner } = from.by;
  const plan = await planned({ stores, runner, ...from });
  const older = new Set<HeldStore>(stores.map(({ store }) => store));
  const brought = await broughtInOrder(
    plan,
    { runner, labelsBy: runner, older },
    {
      keep: () => keeps.keep(plan),
      forget: keeps.forget,
      backUp: nothing,
      fill: nothing,
      version: nothing,
      notes: nothing,
    },
  );
  return { authors: [...brought.values()].flat(), ids: plan.hold.ids };
};

/** `one` gone over by itself, so. */
export const ranOver = (
  one: StoreToMigrate,
  from: Omit<PlannedFrom, "stores" | "runner">,
  keeps: KeepsRun,
): Promise<RanOver> => allRanOver([one], from, keeps);
