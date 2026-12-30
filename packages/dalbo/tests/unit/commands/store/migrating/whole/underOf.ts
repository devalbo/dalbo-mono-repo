import type { UnderAll } from "#src/commands/store/migrating/under.ts";
import { allStand, type Stands } from "#src/commands/store/migrating/whole/allStand.ts";
import { configIn } from "#src/commands/store/judged.ts";
import { placeOf, whereOf } from "#src/commands/storeAccess.ts";
import type { CommandResult } from "#src/commands/result.ts";
import {
  type Fake,
  type FakeOptions,
  fakeContext,
  workspaceFiles,
} from "#tests/helpers/fakeContext.ts";
import { dataOf } from "#tests/helpers/plainError.ts";
import { IN_REPO } from "#tests/helpers/sliceCommands.ts";
import type { FolderSeen } from "#tests/helpers/storeConfigs.ts";

/** A step of a run over every store, given what the command would give it: the folder's lock held, and each store judged (slice-062h, Design 3). */

export interface Stepped<T> {
  readonly fake: Fake;
  readonly result: CommandResult<T>;
}
type Step<T> = (under: UnderAll, all: readonly Stands[]) => Promise<CommandResult<T>>;

export const underOf = async <T>(
  seen: FolderSeen,
  more: FakeOptions,
  step: Step<T>,
): Promise<Stepped<T>> => {
  const fake = fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    seen,
    ...more,
  });
  const { ctx } = fake;
  const placed = await placeOf(ctx, IN_REPO, { author: null, relay: null });
  const place = dataOf(placed);
  const where = await whereOf(ctx, place);
  const result = await ctx.facts.holdingLock(place.folder, async (hold) => {
    const set = dataOf(configIn(seen.config, where.folder, where.repo));
    if (set === null) throw new Error("the folder has a config");
    const under = { ctx, place, where, hold, seen, set };
    const stands = await allStand(under);
    return step(under, dataOf(stands));
  });
  return { fake, result };
};
