import { lineBreak, type Message, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import type { Backups } from "#src/facts/layout/backup.ts";
import { hourOf } from "#src/commands/signed/met/metWords.ts";
import { leftWords } from "#src/commands/store/migrating/said/leftWords.ts";
import type {
  MigrateSaid,
  StoreDone,
  StoreSaid,
  UpFromBackup,
} from "#src/commands/store/migrating/said/outcome.ts";
import { filledWords } from "#src/commands/store/migrating/whole/filledWords.ts";
import type { HeldStore } from "dalbo-facts";
import { PASSED } from "./args.ts";
import { printWarning } from "./slicePrint.ts";

/** Over this many of a store's backups, `facts migrate` lists them (Design 2: "Over 3"). */
const KEPT_QUIETLY = 3;

/** A size as a person reads it: `1.3 MB`, `12 kB`, `512 B`. */
export const sizeOf = (bytes: Backups["whole"][number]["bytes"]): ShownWords => {
  if (bytes >= 1_000_000) return shownWords(`${(bytes / 1_000_000).toFixed(1)} MB`);
  return shownWords(
    bytes >= 1000 ? `${String(Math.round(bytes / 1000))} kB` : `${String(bytes)} B`,
  );
};

/** The first line dalbo's, and the rest two spaces in; nothing where there are none. */
const say = (ctx: Context, lines: readonly ShownWords[]): void => {
  if (lines.length > 0) ctx.print(shownWords(`dalbo: ${lines.join("\n  ")}`));
};

/** An older dalbo's rows rewritten, each old id's new one (slice-012c, R8); nothing, when none was. */
export const sayRewritten = (ctx: Context, { ids }: Pick<MigrateSaid, "ids">): void => {
  if (ids.size === 0) return;
  say(ctx, [
    shownWords(
      `rewrote ${String(ids.size)} rows an older dalbo wrote, each written anew and labelled migrated:`,
    ),
    ...[...ids].map(([old, now]) => shownWords(`${old} is now ${now}`)),
  ]);
};

/** The migrations added; none, where a run that stopped had added them all (slice-062, Design 6). */
const addedWords = (added: UpFromBackup["added"]): ShownWords =>
  shownWords(added.length === 0 ? "its migrations all there already" : `added ${added.join(", ")}`);

/** What to know of the backups there are: one a stopped run left, one that's none, and a list once there are over three. */
const warnOfBackups = (
  ctx: Context,
  { store, repo }: Pick<StoreSaid, "store"> & Pick<MigrateSaid, "repo">,
  { before, backups, authors }: UpFromBackup,
): void => {
  if (before !== null) {
    printWarning(
      ctx,
      message`${value(before)} was left by a run that stopped: it's the store as it was before, the one to keep`,
    );
  }
  for (const partial of backups.partial) {
    printWarning(
      ctx,
      message`${value(partial)} was stopped partway, so it isn't a backup: delete it`,
    );
  }
  const { whole } = backups;
  if (whole.length > KEPT_QUIETLY) {
    const listed = whole.reduce<Message>(
      (sofar, each) => message`${sofar}${lineBreak()}${`${each.time}  ${sizeOf(each.bytes)}`}`,
      message`${repo} has ${String(whole.length)} backups of ${store}, each with ${authors === null ? "the store's facts" : "the store's secrets"}:`,
    );
    printWarning(
      ctx,
      message`${listed}${lineBreak()}yours to delete, in ${value(backups.at)}: the oldest first, once you've checked the store`,
    );
  }
};

/** Backed up, and brought up: for everybody, or for each whose part of it there is. */
const upWords = (store: HeldStore, { backup, added, authors }: UpFromBackup): Said => {
  const holds = authors === null ? "the store" : "the store's secrets";
  const whose = authors?.length === 0 ? "no author yet" : authors?.join(", ");
  return [
    [
      shownWords(`backed up ${store} to ${backup}`),
      shownWords(`it holds ${holds}, as the store does: yours to delete once you've checked it`),
    ],
    [shownWords(`${store}: current, ${authors === null ? addedWords(added) : `for ${whose}`}`)],
  ];
};

/** Each thing said, by its lines. */
type Said = readonly (readonly ShownWords[])[];

const doneWords = (store: HeldStore, done: StoreDone): Said => {
  switch (done.is) {
    case "current":
      return [[shownWords(`${store}: already current`)]];
    case "read":
      return [
        [
          shownWords(
            `${store}: current, added ${done.added.join(", ")}: every row read, no backup, its history being git's`,
          ),
        ],
      ];
    case "made-again":
      return [
        [
          shownWords(
            `${store}'s ${done.was} was gone: it's made again, and filled from ${done.from.join(" and ")}`,
          ),
        ],
      ];
    case "brought-up":
      return upWords(store, done);
  }
};

const sayEach = (ctx: Context, lines: Said): void => {
  for (const one of lines) say(ctx, one);
};

/** What there was before the stores were gone over: a run that stopped, and the backup its rows were in. */
const printBefore = (ctx: Context, { finished, last, rowsFrom }: MigrateSaid): void => {
  if (finished !== null)
    say(ctx, [shownWords(`a run that stopped at ${hourOf({ at: finished })} is finished`)]);
  if (last !== null)
    say(ctx, [
      shownWords(`${last} is the last to be brought up, so every store is made whole with it`),
    ]);
  if (rowsFrom !== null) {
    printWarning(
      ctx,
      message`a run stopped partway had left it past its config: the older rows were taken from its backup of ${rowsFrom.time}, ${value(rowsFrom.path)}, the one to keep`,
    );
  }
};

/** What `facts migrate` did (slice-062h, Design 9): each store in turn, then what it did to them all, and what's left. */
export const printMigrated = (ctx: Context, said: MigrateSaid): typeof PASSED => {
  printBefore(ctx, said);
  for (const { store, done } of said.each) {
    sayEach(ctx, doneWords(store, done));
    if (done.is === "brought-up") warnOfBackups(ctx, { store, repo: said.repo }, done);
  }
  sayRewritten(ctx, said);
  sayEach(
    ctx,
    said.each.map(({ store, lacked }) => filledWords(store, lacked)),
  );
  sayEach(ctx, leftWords(said.left));
  return PASSED;
};
