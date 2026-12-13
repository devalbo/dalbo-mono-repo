import { command, constant, object, or } from "@optique/core";
import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import { type CopyDone, copyFacts } from "../commands/factsCopy.ts";
import { migrate } from "../commands/store/migrate.ts";
import { printMigrated } from "./migrateCli.ts";
import { type Handler, PASSED, settle, taking } from "./args.ts";
import { author, printWarning, relay, USAGE, writeOf } from "./sliceCli.ts";

/**
 * A fact another author's Evolu database lacks, and who's to copy it there: the command names them,
 * since run as anyone else it copies nothing (cl-rv1's validation, 2026-12-11).
 */
const leftWords = ({
  type,
  slice,
  id,
  author: by,
  missingFrom,
}: CopyDone["left"][number]): Message =>
  by === null
    ? message`${type} ${value(slice)} ${id.slice(0, 8)} isn't in ${missingFrom}, and has no author, so ${missingFrom === "evolu" ? "no Evolu database takes it" : "SQLite won't take it as anyone's"}${lineBreak()}start the stores again, as a store gone wrong is`
    : message`${type} ${value(slice)} ${id.slice(0, 8)} isn't in evolu, and it's ${value(by)}'s${lineBreak()}${value(by)} copies it: ${commandLine(`pnpm dalbo facts copy --author ${by}`)}`;

/** What `facts copy` did: a line a fact copied, then each left for its author; or nothing to copy. */
const printCopied = (ctx: Context, done: CopyDone): number => {
  if (done.one) {
    ctx.print(shownWords("dalbo: nothing to copy between: the store is one"));
    return PASSED;
  }
  if (done.filled) {
    ctx.print(shownWords("dalbo: made dalbo-db.sqlite again, filled from the others"));
  }
  for (const { held, to } of done.copied) {
    ctx.print(
      shownWords(`dalbo: copied ${held.type} ${held.slice} ${held.id.slice(0, 8)} to ${to}`),
    );
  }
  for (const left of done.left) {
    printWarning(ctx, leftWords(left));
  }
  if (done.copied.length === 0 && done.left.length === 0 && !done.filled) {
    ctx.print(shownWords("dalbo: nothing to copy"));
  }
  return PASSED;
};

const factsWords = or(
  command("copy", object({ asked: constant("copy"), author, relay })),
  command("migrate", object({ asked: constant("migrate"), author })),
);

/** `dalbo facts copy` (slice-002a2, Design 5) and `dalbo facts migrate` (slice-003a2c, Design 2). */
export const FACTS_HANDLERS: Readonly<Record<"facts", Handler>> = {
  facts: taking(factsWords, USAGE, async (ctx, asked, cwd) =>
    asked.asked === "copy"
      ? settle(ctx, await copyFacts(ctx, cwd, writeOf(asked)), (done) => printCopied(ctx, done))
      : settle(ctx, await migrate(ctx, cwd, writeOf(asked)), (said) => printMigrated(ctx, said)),
  ),
};
