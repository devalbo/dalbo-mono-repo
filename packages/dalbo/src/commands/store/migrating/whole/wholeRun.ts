import type { HeldStore } from "dalbo-facts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { unreleasedRefusal } from "#src/commands/store/refusals.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import { type Brought, broughtInOrder } from "#src/facts/migrating/workedOut/broughtInOrder.ts";
import { doesOf } from "./doesOf.ts";
import { type Going, goingBy } from "./going.ts";
import { type Scope, scopeOf } from "./scope.ts";
import { Steps } from "./steps.ts";

/** `facts migrate` over every store of a folder, in one run under its lock (slice-062h, Design 3). */

/** What a run did, for the command to say. */
export interface RunDone extends Going {
  readonly scope: Scope;
  /** Whose part of each was opened or made; null where there was nothing to do. */
  readonly brought: Brought | null;
  readonly backups: ReadonlyMap<HeldStore, BackupPath>;
}

const nothing = (): Promise<void> => Promise.resolve();

/** Every store of it current and with every row it can have, and no run that stopped: there's nothing to do. */
const isDone = ({ all, left }: Going, { plan }: Scope): boolean => {
  const older = olderIn(all);
  return (
    left.kept === null &&
    plan.lost.length === 0 &&
    plan.each.every(({ of, gone, rows }) => gone.length + rows.length === 0 && !older.has(of.store))
  );
};

const olderIn = (all: Going["all"]): ReadonlySet<HeldStore> =>
  new Set(all.flatMap(({ entry, isOlder }) => (isOlder ? [entry.type] : [])));

const goneOver = async (
  under: UnderAll,
  going: Going,
  { scope, steps }: { readonly scope: Scope; readonly steps: Steps },
): Promise<CommandResult<RunDone>> => {
  const does = doesOf(under, going, steps);
  const { backups } = steps;
  if (isDone(going, scope)) {
    // What a run left that stopped once it had finished: its file, and nothing else.
    if (!scope.isPart) await does.forget();
    return succeeded({ ...going, scope, brought: null, backups });
  }
  const { ctx, where, place } = under;
  const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
  if (unreleased !== null) return unreleasedRefusal(unreleased);
  const by = { runner: place.me, older: olderIn(going.all) };
  const kept = scope.isPart ? { ...does, notes: nothing, forget: nothing } : does;
  const brought = await broughtInOrder(scope.plan, by, kept);
  return succeeded({ ...going, scope, brought, backups });
};

/** `named` is the one store that's asked for; null for them all. */
export const wholeRun = async (
  under: UnderAll,
  named: HeldStore | null,
): Promise<CommandResult<RunDone>> => {
  const steps = new Steps();
  try {
    const going = await goingBy(under, steps);
    if (!going.success) return going;
    const scope = scopeOf(going.data, named);
    if (!scope.success) return scope;
    const done = await goneOver(under, going.data, { scope: scope.data, steps });
    return done;
  } catch (error) {
    return steps.failed(error);
  }
};
