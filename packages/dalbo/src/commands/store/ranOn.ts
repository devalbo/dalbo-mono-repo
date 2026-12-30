import {
  LineUnreadableError,
  type SaysOfItself,
  StoreParityError,
  thrownApart,
  writesToOf,
} from "dalbo-store-interface";
import type { HeldStore } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { parityRefusal } from "#src/commands/signed/storeRefusals.ts";
import { StoreMovedOn } from "#src/commands/store/judged.ts";
import {
  closedAfter,
  logUnreadable,
  refusedBy,
  slowOrConfig,
} from "#src/commands/store/refusals.ts";
import type { Runner, Writer } from "#src/commands/storeAccess.ts";
import { toldOf } from "#src/recording/trouble/watch/faults.ts";

/** What a command does on its store once that's judged: it's opened, used and closed, and what either throws is refused where it's a refusal. */

/** What's opened: closed after, and it says how far its writes go. */
export type Opens = AsyncDisposable & SaysOfItself;

/** Who runs it, and the stores the workspace's config holds. */
interface Runs {
  readonly runner: Runner;
  readonly holds: readonly HeldStore[];
}

/** A store to be opened, and what's done on it. */
interface OnStore<S, T> {
  readonly opening: () => Promise<CommandResult<S>>;
  readonly body: (store: S, writer: Writer) => Promise<CommandResult<T>>;
}

/** `body` run on the store `opening` gives, and closed after; what either threw refused, where it's a refusal. */
export const ranOn = async <S extends Opens, T>(
  ctx: Context,
  { runner, holds }: Runs,
  { opening, body }: OnStore<S, T>,
): Promise<CommandResult<T>> => {
  let done: CommandResult<T> | null = null;
  try {
    const opened = await opening();
    if (!opened.success) return opened;
    await using store = opened.data;
    const { writesTo, writeFailed } = store;
    done = await body(store, { ...runner, writeFailed, writesTo: writesToOf(writesTo, holds) });
    return done;
  } catch (thrown) {
    // The body's own refusal, its store's close failing after it: the refusal said, then the close's (C8).
    if (done?.success === false) return closedAfter(done, thrownApart(thrown).every);
    return refusedBy(thrown, (error) => {
      if (error instanceof StoreMovedOn) return { success: false, error: error.refusal };
      if (error instanceof StoreParityError)
        return toldOf(ctx, parityRefusal(error, runner), runner.me);
      if (error instanceof LineUnreadableError) return logUnreadable(error, runner.asMe);
      return slowOrConfig(error, ctx.now);
    });
  }
};
