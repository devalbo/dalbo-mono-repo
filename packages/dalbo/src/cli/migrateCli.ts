import { lineBreak, type Message, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import type { MigrateSaid } from "../commands/store/migrate.ts";
import { PASSED } from "./args.ts";
import { printWarning } from "./slicePrint.ts";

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

/** What `facts migrate` did (Design 2): the backup, the store brought up, and any warnings. */
export const printMigrated = (ctx: Context, { store, done }: MigrateSaid): number => {
  if (done.is === "current") {
    say(ctx, `${store}: already current`);
    return PASSED;
  }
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
