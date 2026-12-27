import { lineBreak, type Message, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import type { MigrateSaid } from "#src/commands/store/migrating/under.ts";
import { PASSED } from "./args.ts";
import { printWarning } from "./slicePrint.ts";
import { reviewedCommand } from "../commands/store/rebuildRefusals.ts";
import type { Rebuilt } from "../commands/store/rebuilding.ts";
import type { Reviewed } from "#src/commands/store/migrating/reviewing.ts";

/** Over this many of a store's backups, `facts migrate` lists them (Design 2: "Over 3"). */
const KEPT_QUIETLY = 3;

/** A size as a person reads it: `1.3 MB`, `12 kB`, `512 B`. */
export const sizeOf = (bytes: number): string => {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return bytes >= 1000 ? `${String(Math.round(bytes / 1000))} kB` : `${String(bytes)} B`;
};

const say = (ctx: Context, words: string): void => {
  ctx.print(shownWords(`dalbo: ${words}`));
};

const indented = (ctx: Context, words: string): void => {
  ctx.print(shownWords(`  ${words}`));
};

/** The first run (slice-003a2a, implementation 5): what it read, the review, and each second run. */
const printReviewed = (ctx: Context, done: Reviewed, asMe: string): number => {
  const rows = `${String(done.read)} rows of version 1, made into ${String(done.made)}`;
  say(ctx, `read ${done.stores.join(" and ")}: ${rows}; no store was changed`);
  if (done.replaced !== null) indented(ctx, `the review made at ${done.replaced} is replaced`);
  const notRead = done.notRead === 1 ? "1 note" : `${String(done.notRead)} notes`;
  say(ctx, `the review is ${done.review}: ${notRead} nothing was read in`);
  indented(ctx, "read it, then rebuild each store from it, one a run:");
  for (const store of done.stores) indented(ctx, reviewedCommand(store, done.hash, asMe));
  return PASSED;
};

/** A second run: the store rebuilt, where the old one is, and what's left. */
const printRebuilt = (ctx: Context, done: Rebuilt, asMe: string): number => {
  say(ctx, `rebuilt ${done.store} from the review made at ${done.madeAt}`);
  indented(ctx, `the old store is aside, with the config and both zips: ${done.aside}`);
  indented(ctx, "yours to delete once you've checked the new one");
  const [next] = done.left;
  say(
    ctx,
    next === undefined
      ? "the migration is done: dalbo-store-migrating is removed"
      : `then: ${reviewedCommand(next, done.hash, asMe)}`,
  );
  return PASSED;
};

/** The JSON store's: brought up, and each old row's new id (slice-012c, Design 7, A and R8). */
/** An older dalbo's rows rewritten, each old id's new one (slice-012c, R8); nothing, when none was. */
export const sayRewritten = (ctx: Context, ids: ReadonlyMap<string, string>): void => {
  if (ids.size === 0) return;
  const each = [...ids].map(([old, now]) => `\n  ${old} is now ${now}`).join("");
  say(
    ctx,
    `rewrote ${String(ids.size)} rows an older dalbo wrote, each written anew and labelled migrated:${each}`,
  );
};

const printRead = (
  ctx: Context,
  store: MigrateSaid["store"],
  done: Extract<MigrateSaid["done"], { readonly is: "read" }>,
): number => {
  say(
    ctx,
    `${store}: current, added ${done.added.join(", ")}: every row read, no backup, its history being git's`,
  );
  sayRewritten(ctx, done.ids);
  return PASSED;
};

/** What `facts migrate` did (Design 2): the backup, the store brought up, and any warnings. */
export const printMigrated = (ctx: Context, { store, done }: MigrateSaid, asMe = ""): number => {
  if (done.is === "current") {
    say(ctx, `${store}: already current`);
    return PASSED;
  }
  if (done.is === "reviewed") return printReviewed(ctx, done, asMe);
  if (done.is === "rebuilt") return printRebuilt(ctx, done, asMe);
  if (done.is === "read") return printRead(ctx, store, done);
  say(ctx, `backed up ${store} to ${done.backup}`);
  const holds = store === "evolu" ? "the store's secrets" : "the store";
  ctx.print(
    shownWords(`  it holds ${holds}, as the store does: yours to delete once you've checked it`),
  );
  say(
    ctx,
    store === "sqlite"
      ? `sqlite: current, added ${done.added.join(", ")}`
      : `evolu: current, for ${done.authors.length === 0 ? "no author yet" : done.authors.join(", ")}`,
  );
  sayRewritten(ctx, done.ids);
  if (done.before !== null) {
    printWarning(
      ctx,
      message`${value(done.before)} was left by a run that stopped: it's the store as it was before, the one to keep`,
    );
  }
  for (const partial of done.backups.partial) {
    printWarning(
      ctx,
      message`${value(partial)} was stopped partway, so it isn't a backup: delete it`,
    );
  }
  const { whole } = done.backups;
  if (whole.length > KEPT_QUIETLY) {
    const listed = whole.reduce<Message>(
      (sofar, each) => message`${sofar}${lineBreak()}${`${each.time}  ${sizeOf(each.bytes)}`}`,
      message`${done.repo} has ${String(whole.length)} backups of ${store}, each with ${store === "evolu" ? "the store's secrets" : "the store's facts"}:`,
    );
    printWarning(
      ctx,
      message`${listed}${lineBreak()}yours to delete, in ${value(done.backups.at)}: the oldest first, once you've checked the store`,
    );
  }
  return PASSED;
};
