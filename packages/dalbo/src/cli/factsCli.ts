import { resolve } from "node:path";
import { argument, command, constant, object, option, optional, or } from "@optique/core";
import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { type Context, filePathSchema } from "../adapters/ports.ts";
import { type CopyDone, copyFacts } from "../commands/factsCopy.ts";
import { rowWords } from "../commands/storeAccess.ts";
import { asMeOf } from "../commands/storeChoice.ts";
import { givenHashSchema } from "../facts/migrating/steps.ts";
import { type Exported, exportFacts } from "../commands/store/export.ts";
import { type Imported, importFacts } from "../commands/store/import.ts";
import { migrate } from "../commands/store/migrate.ts";
import { printMigrated } from "./migrateCli.ts";
import { type Handler, PASSED, settle, taking, value as valueOf } from "./args.ts";
import { author, relay, USAGE, writeOf } from "./sliceCli.ts";
import { printWarning } from "./slicePrint.ts";

/**
 * A fact another author's Evolu database lacks, and who's to copy it there: the command names them,
 * since run as anyone else it copies nothing (cl-rv1's validation, 2026-12-11).
 */
const leftWords = ({
  type,
  fact,
  id,
  author: by,
  missingFrom,
}: CopyDone["left"][number]): Message =>
  by === null
    ? message`${rowWords(type, fact, id)} isn't in ${missingFrom}, and has no author, so ${missingFrom === "evolu" ? "no Evolu database takes it" : "SQLite won't take it as anyone's"}${lineBreak()}start the stores again, as a store gone wrong is`
    : message`${rowWords(type, fact, id)} isn't in evolu, and it's ${value(by)}'s${lineBreak()}${value(by)} copies it: ${commandLine(`pnpm dalbo facts copy --author ${by}`)}`;

/**
 * Rows counted by kind, naming only the kinds with rows (slice-003a2a, implementation 6: there are
 * 36), or "no rows" for none.
 */
const countWords = (counts: readonly { readonly type: string; readonly count: number }[]): string =>
  counts
    .filter(({ count }) => count > 0)
    .map(({ type, count }) => `${String(count)} ${type}`)
    .join(", ") || "no rows";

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
    ctx.print(shownWords(`dalbo: copied ${rowWords(held.type, held.fact, held.id)} to ${to}`));
  }
  for (const left of done.left) {
    printWarning(ctx, leftWords(left));
  }
  if (done.copied.length === 0 && done.left.length === 0 && !done.filled) {
    ctx.print(shownWords("dalbo: nothing to copy"));
  }
  return PASSED;
};

/** What `facts export` wrote: each kind's rows, and where. */
const printExported = (ctx: Context, { to, rows }: Exported): number => {
  const counts = countWords(rows);
  ctx.print(shownWords(`dalbo: exported ${counts} to ${to}`));
  return PASSED;
};

/** What `facts import` built: each kind's rows, where, which store, whose; and that it's checked. */
const printImported = (ctx: Context, { counts, into, kind, authors }: Imported): number => {
  const rows = countWords(counts);
  const whose = authors.length === 0 ? "no one's" : authors.join(", ");
  ctx.print(shownWords(`dalbo: imported ${rows} into ${into}, as ${kind}, for ${whose}`));
  ctx.print(shownWords("dalbo: checked: the store exports as the zip"));
  return PASSED;
};

/** Where `facts export` writes: a path, as given, read from where dalbo runs. */
const ZIP = argument(valueOf(filePathSchema, "ZIP", filePathSchema.parse("facts.zip")));

const factsWords = or(
  command("copy", object({ asked: constant("copy"), author, relay })),
  command(
    "migrate",
    object({
      asked: constant("migrate"),
      author,
      reviewed: optional(
        option("--reviewed", valueOf(givenHashSchema, "HASH", givenHashSchema.parse("0"))),
      ),
    }),
  ),
  command("export", object({ asked: constant("export"), zip: ZIP, author, relay })),
  command("import", object({ asked: constant("import"), zip: ZIP, author, relay })),
);

/**
 * `dalbo facts copy` (slice-002a2, Design 5), `dalbo facts migrate` (slice-003a2c, Design 2) and
 * `dalbo facts export` and `dalbo facts import` (slice-003a2d).
 */
export const FACTS_HANDLERS: Readonly<Record<"facts", Handler>> = {
  facts: taking(factsWords, USAGE, async (ctx, asked, cwd) => {
    if (asked.asked === "copy") {
      return settle(ctx, await copyFacts(ctx, cwd, writeOf(asked)), (done) =>
        printCopied(ctx, done),
      );
    }
    if (asked.asked === "migrate") {
      const args = writeOf(asked);
      return settle(ctx, await migrate(ctx, cwd, args, asked.reviewed ?? null), (said) =>
        printMigrated(ctx, said, asMeOf(args.author)),
      );
    }
    const zip = filePathSchema.parse(resolve(cwd, asked.zip));
    if (asked.asked === "import") {
      return settle(ctx, await importFacts(ctx, cwd, writeOf(asked), zip), (done) =>
        printImported(ctx, done),
      );
    }
    return settle(ctx, await exportFacts(ctx, cwd, writeOf(asked), zip), (done) =>
      printExported(ctx, done),
    );
  }),
};
