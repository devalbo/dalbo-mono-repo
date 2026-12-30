import type { HeldStore } from "dalbo-facts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { unreleasedRefusal } from "#src/commands/store/refusals.ts";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import { type Brought, broughtInOrder } from "#src/facts/migrating/workedOut/broughtInOrder.ts";
import { type Does, doesOf } from "./doesOf.ts";
import { type Going, goingBy, isAllDone } from "./going.ts";
import { Steps } from "./steps.ts";

/** `facts migrate` over every store of a folder, in one run under its lock (slice-062h, Design 3). */

/** What a run did, for the command to say. */
export interface RunDone extends Going {
  readonly did:
    | { readonly is: "current" }
    | {
        readonly is: "brought-up";
        readonly brought: Brought;
        readonly backups: ReadonlyMap<HeldStore, BackupPath>;
        readonly whole: Does["whole"];
      };
}

const goneOver = async (
  under: UnderAll,
  going: Going,
  steps: Steps,
): Promise<CommandResult<RunDone>> => {
  const { does, whole } = doesOf(under, going, steps);
  if (isAllDone(going)) {
    // What a run left that stopped once it had finished: its file, and nothing else.
    await does.forget();
    return succeeded({ ...going, did: { is: "current" } });
  }
  const { ctx, where, place } = under;
  const unreleased = await unreleasedOn(ctx, where.folder, where.repo);
  if (unreleased !== null) return unreleasedRefusal(unreleased);
  const older = new Set(going.all.flatMap(({ entry, isOlder }) => (isOlder ? [entry.type] : [])));
  const brought = await broughtInOrder(going.plan, { runner: place.me, older }, does);
  return succeeded({
    ...going,
    did: { is: "brought-up", brought, backups: steps.backups, whole },
  });
};

export const wholeRun = async (under: UnderAll): Promise<CommandResult<RunDone>> => {
  const steps = new Steps();
  try {
    const going = await goingBy(under, steps);
    if (!going.success) return going;
    const done = await goneOver(under, going.data, steps);
    return done;
  } catch (error) {
    return steps.failed(error);
  }
};
