import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { refused } from "#src/commands/store/refusing/verdictRefused.ts";
import { type BringUp, type Standing, standingOf } from "#src/commands/store/migrating/standing.ts";
import type { Under } from "#src/commands/store/migrating/under.ts";
import {
  type HeldEntry,
  heldEntriesOf,
  isInFolder,
  type OneStore,
} from "#src/facts/layout/config.ts";
import { isTooOld, judge, type StoreVersion } from "#src/facts/layout/version.ts";

/** How every store of a folder stands before a run of `facts migrate`, judged before any is asked for its rows (slice-062h, Design 3). */

/** A store that a run can go over. */
export interface Stands {
  readonly entry: HeldEntry;
  /** What's to be done to one that's there and older; null for one that's current, or lost. */
  readonly bringUp: BringUp | null;
  /** Its files aren't there: it's made again, and filled from the others. */
  readonly isLost: boolean;
  /** Its version is to be written: it's older, or was when it was lost. */
  readonly isOlder: boolean;
}

type Judged = Standing & Pick<Stands, "entry">;

type NotCurrent = Exclude<StoreVersion, { readonly is: "current" }>;

/** What no run mends: another repo's, one that's diverged or can't be read, one from too long ago, or stores that are all lost. */
const cantBegin = (folder: StoreVersion, judged: readonly Judged[]): NotCurrent | null => {
  // Each is judged with its folder, so what's wrong with that is every one's.
  const versions = judged.map(({ version }) => version);
  const bad = versions.find(
    (version) => !["current", "older", "missing"].includes(version.is) || isTooOld(version),
  );
  if (bad !== undefined && bad.is !== "current") return bad;
  const areAllLost = judged.every(({ version }) => version.is === "missing");
  return areAllLost && folder.is !== "current" ? folder : null;
};

/** Each of the config's stores, in its order; or the first thing that no run mends, refused as any command is. */
export const allStand = async (
  under: Pick<Under, "ctx" | "where" | "seen" | "set">,
): Promise<CommandResult<readonly Stands[]>> => {
  const { ctx, where, seen, set } = under;
  const { known } = ctx.facts;
  const entries = heldEntriesOf(set);
  const ids = entries.map(({ id }) => id);
  const judged = await Promise.all(
    entries.map(async (entry): Promise<Judged> => {
      const standing = await standingOf(under, entry);
      return { ...standing, entry };
    }),
  );
  const bad = cantBegin(judge(seen, known, where.repo, ids), judged);
  if (bad !== null) return refused(ctx, bad, set, where);
  const newest = known.at(-1)?.name;
  return succeeded(
    judged.map(({ entry, version, bringUp }) => {
      const isLost = version.is === "missing";
      const isOlder = bringUp !== null || (isLost && entry.version.name !== newest);
      return { entry, bringUp, isLost, isOlder };
    }),
  );
};

/** A store that an older dalbo brought up in place, and what's to be done to it. */
export interface InPlace extends Pick<Stands, "bringUp"> {
  readonly entry: OneStore;
}

/** Those of them that are backed up, and that an older dalbo kept a file of. */
export const inPlaceOf = (all: readonly Stands[]): readonly InPlace[] =>
  all.flatMap(({ entry, bringUp }) => (isInFolder(entry) ? [{ entry, bringUp }] : []));
