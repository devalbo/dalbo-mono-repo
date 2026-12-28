import { JSONL_FS } from "dalbo-facts";
import type { JsonRoot } from "dalbo-store-json";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { type JudgedWhere, judgedToCopy, stillCurrentBy } from "#src/commands/store/judged.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";
import { pagesLeft } from "#src/pages/pagesLeft.ts";
import { type CopiedOver, copyBetween, type Copying } from "./between.ts";
import { type SoFar, stoppingAt } from "./stopped.ts";

/** A store that's lost, made again and filled from the others (slice-003a2c, choice 9). */

/** The lost stores made, filled from the others: SQLite's file, the JSON store under its root. */
export interface MadeAgain {
  readonly sqlite: boolean;
  readonly json: JsonRoot | null;
}

/**
 * What `facts copy` did: each fact copied, and each it left: another author's for them to copy,
 * and one with no author, which no store takes as anyone's.
 */
export interface CopyDone extends CopiedOver {
  readonly made: MadeAgain;
  /** With one store there's nothing to copy between, and nothing is looked at (choice 9). */
  readonly one: boolean;
}

const NONE_MADE: MadeAgain = { sqlite: false, json: null };
const NOTHING_BETWEEN: CopyDone = { copied: [], left: [], made: NONE_MADE, one: true };

/** Before anything's copied. */
const NOTHING_YET: SoFar = { copied: [], filled: [], sqliteApart: false };

/** What's copied into, and which of its stores aren't there. */
interface Lost extends Pick<Copying, "place" | "judged" | "hold" | "stillCurrent"> {
  readonly missing: JudgedStore["holds"];
}

/** SQLite's file filled apart, with what the other stores lack, and put in its place once whole. */
const copiedApart = async (ctx: Context, { missing, ...lost }: Lost): Promise<CopiedOver> => {
  const { judged } = lost;
  if (!missing.includes("sqlite"))
    return copyBetween(ctx, { ...lost, sqliteAt: judged, sqliteApart: false });
  const fill = await stoppingAt("sqlite", NOTHING_YET, () => ctx.facts.fillSqlite(judged.folder));
  const done = await copyBetween(ctx, { ...lost, sqliteAt: fill.store, sqliteApart: true });
  const others = { ...soFarOf(done), sqliteApart: true };
  await stoppingAt("sqlite", others, () => fill.done());
  return done;
};

/** All of a copy done, each store having had what it lacked. */
const soFarOf = ({ copied }: CopiedOver): SoFar => ({
  copied,
  filled: copied.map(({ to }) => to),
  sqliteApart: false,
});

/** Each store that's lost made again, and what was copied. */
const madeAgain = async (ctx: Context, lost: Lost): Promise<CopyDone> => {
  const { judged, missing } = lost;
  const done = await copiedApart(ctx, lost);
  const makeJson = () => ctx.facts.makeJson(judged);
  const json = missing.includes(JSONL_FS)
    ? await stoppingAt(JSONL_FS, soFarOf(done), makeJson)
    : null;
  const made = { sqlite: missing.includes("sqlite"), json: json?.root ?? null };
  return { ...done, made, one: false };
};

/**
 * A store lost, filled under the lock (choice 9), the folder looked at again once it's held, as
 * another copy may have filled it: SQLite's file filled apart and put in its place once whole;
 * Evolu's folder made again as its author's database opens; the JSON store filled by one `keep`,
 * whole by its journal, under the hold (slice-003a3, Design 6), its folder there even with no fact
 * to fill it with.
 */
const filling = async (
  ctx: Context,
  place: Place,
  where: JudgedWhere,
): Promise<CommandResult<CopyDone>> => {
  const stillCurrent = stillCurrentBy(() => judgedToCopy(ctx, where));
  const filled = await ctx.facts.holdingLock(where.folder, async (hold) => {
    const again = await judgedToCopy(ctx, where);
    if (!again.success) return again;
    if (again.data.is === "one") return succeeded({ done: NOTHING_BETWEEN, judged: null });
    const { judged, missing } = again.data;
    const done = await madeAgain(ctx, { place, judged, missing, hold, stillCurrent });
    return succeeded({ done, judged });
  });
  if (!filled.success) return filled;
  const { done, judged } = filled.data;
  if (judged?.holds.includes(JSONL_FS) === true)
    await pagesLeft(ctx, judged, { author: place.me, held: null, stillCurrent });
  return succeeded(done);
};

/** The copy made, as the folder is found: one store, every store there, or one lost. */
export const copiedIn = async (
  ctx: Context,
  place: Place,
  where: JudgedWhere,
): Promise<CommandResult<CopyDone>> => {
  const judging = await judgedToCopy(ctx, where);
  if (!judging.success) return judging;
  if (judging.data.is === "one") return succeeded(NOTHING_BETWEEN);
  const { judged, missing } = judging.data;
  if (missing.length > 0) return filling(ctx, place, where);
  const done = await copyBetween(ctx, {
    place,
    judged,
    sqliteAt: judged,
    hold: null,
    stillCurrent: stillCurrentBy(() => judgedToCopy(ctx, where)),
    sqliteApart: false,
  });
  return succeeded({ ...done, made: NONE_MADE, one: false });
};
