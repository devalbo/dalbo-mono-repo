import { type HeldStore, jsonLogsAt, jsonRootSchema, type LockHold } from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { SeveralKeptWhole } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";
import {
  type JudgedWhere,
  judgedToCopy,
  stillCurrentBy,
  StoreMovedOn,
} from "#src/commands/store/judged.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";
import { pagesLeft } from "#src/pages/pagesLeft.ts";

/** What `facts copy` does: the folder's stores made whole, whichever they are, under its lock (slice-062h, Design 2). */

/** What it did: one store has nothing to copy between, and nothing is looked at (choice 9). */
export type CopyDone =
  | { readonly is: "one" }
  | (Omit<Awaited<ReturnType<SeveralKeptWhole["madeWhole"]>>, "made"> & {
      /** Each store that was lost and is made again, by where it is. */
      readonly made: readonly ShownWords[];
    });

const ONE: CopyDone = { is: "one" };

/** A copy asked for: who by, and of which folder. */
export interface CopyAsked {
  readonly place: Place;
  readonly where: JudgedWhere;
}

/** Where a store that's made again is, as it's said. */
const againAt = (
  ctx: Context,
  { folder, recordsFolder }: JudgedStore,
  store: HeldStore,
): ShownWords => {
  const kept = ctx.facts.inFolder(folder).find((each) => each.store === store);
  if (kept !== undefined) return shownWords(`${kept.keptAt.file} again`);
  return shownWords(jsonLogsAt(jsonRootSchema.parse(recordsFolder)));
};

/** What was done, and the stores it was done to: null where there's one. */
interface Copied {
  readonly done: CopyDone;
  readonly judged: JudgedStore | null;
}

/** The store moved on, or the workspace's own refusal. */
export const isNotTheStores = (thrown: Error): boolean =>
  thrown instanceof StoreMovedOn || thrown instanceof ConfigInvalid;

/** Under the lock, the folder looked at again, as another copy may have filled it. */
const copiedUnder = async (
  ctx: Context,
  { place: { me, relay }, where }: CopyAsked,
  held: LockHold,
): Promise<CommandResult<Copied>> => {
  const judging = await judgedToCopy(ctx, where);
  if (!judging.success) return judging;
  if (judging.data.is === "one") return succeeded({ done: ONE, judged: null });
  const { judged, missing } = judging.data;
  const stillCurrent = stillCurrentBy(() => judgedToCopy(ctx, where));
  const as = { author: me, relay, held, stillCurrent, isNotTheStores };
  const whole = ctx.facts.wholeOf({ judged, missing, tooBig: [], ...as });
  const { made, ...filled } = await whole.madeWhole(me);
  const done = { ...filled, made: made.map((store) => againAt(ctx, judged, store)) };
  return succeeded({ done, judged });
};

/** The copy made, as the folder is found, and its pages once the lock's let go. With one store the lock isn't taken. */
export const copiedIn = async (
  ctx: Context,
  asked: CopyAsked,
): Promise<CommandResult<CopyDone>> => {
  const { place, where } = asked;
  const judging = await judgedToCopy(ctx, where);
  if (!judging.success) return judging;
  if (judging.data.is === "one") return succeeded(ONE);
  const copied = await ctx.facts.holdingLock(where.folder, (held) => copiedUnder(ctx, asked, held));
  if (!copied.success) return copied;
  const { done, judged } = copied.data;
  const stillCurrent = stillCurrentBy(() => judgedToCopy(ctx, where));
  if (judged !== null) await pagesLeft(ctx, judged, { author: place.me, held: null, stillCurrent });
  return succeeded(done);
};
