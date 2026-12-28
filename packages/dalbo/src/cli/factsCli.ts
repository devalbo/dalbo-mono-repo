import { resolve } from "node:path";
import { merge, object, or } from "@optique/core";
import { WHY } from "#src/recording/why.ts";
import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { type Context } from "#src/adapters/ports.ts";
import { filePathSchema, type HeldStore, JSONL_FS } from "dalbo-facts";
import type { CopyDone } from "#src/commands/copying/filling.ts";
import { copyFacts } from "#src/commands/copying/factsCopy.ts";
import { rowWords } from "#src/commands/signed/faultsFound.ts";
import { asMeOf } from "#src/commands/storeChoice.ts";
import { givenHashSchema } from "#src/facts/migrating/steps.ts";
import { type Exported, exportFacts } from "#src/commands/store/export.ts";
import { type Imported, importFacts } from "#src/commands/store/import.ts";
import { migrate } from "#src/commands/store/migrate.ts";
import { printMigrated, sayRewritten } from "./migrateCli.ts";
import { PASSED, type refuse, settle } from "./args.ts";
import { author, relay, writeOf } from "./sliceCli.ts";
import { recorded } from "#src/recording/recorded.ts";
import { argumentOf, commandOf, nameOf, valuedOf } from "#src/catalog/parsers.ts";
import { root } from "./initCli.ts";
import { printWarning } from "./slicePrint.ts";
import { jsonFilesAt } from "dalbo-store-json";
import { suggested } from "#src/catalog/said.ts";

/** Why a store doesn't take a fact with no author. */
const NOBODYS: Readonly<Record<HeldStore, Message>> = {
  sqlite: message`SQLite won't take it as anyone's`,
  evolu: message`no Evolu database takes it`,
  [JSONL_FS]: message`the JSON store won't take it as anyone's`,
};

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
    ? message`${rowWords(type, fact, id)} isn't in ${missingFrom}, and has no author, so ${NOBODYS[missingFrom]}${lineBreak()}start the stores again, as a store gone wrong is`
    : message`${rowWords(type, fact, id)} isn't in evolu, and it's ${value(by)}'s${lineBreak()}${value(by)} copies it: ${commandLine(suggested("facts copy", [["author", by]]))}`;

/**
 * Rows counted by kind, naming only the kinds with rows (slice-003a2a, implementation 6: there are
 * 36), or "no rows" for none.
 */
const countWords = (counts: Exported["rows"]) =>
  counts
    .filter(({ count }) => count > 0)
    .map(({ type, count }) => `${String(count)} ${type}`)
    .join(", ") || "no rows";

/** What `facts copy` did: a line a fact copied, then each left for its author; or nothing to copy. */
const printCopied = (ctx: Context, done: CopyDone): ReturnType<typeof refuse> => {
  if (done.one) {
    ctx.print(shownWords("dalbo: nothing to copy between: the store is one"));
    return PASSED;
  }
  const { sqlite, json } = done.made;
  if (sqlite) {
    ctx.print(shownWords("dalbo: made dalbo-db.sqlite again, filled from the others"));
  }
  if (json !== null) {
    ctx.print(shownWords(`dalbo: made ${jsonFilesAt(json).store}, filled from the others`));
  }
  for (const { held, to } of done.copied) {
    ctx.print(shownWords(`dalbo: copied ${rowWords(held.type, held.fact, held.id)} to ${to}`));
  }
  for (const left of done.left) {
    printWarning(ctx, leftWords(left));
  }
  if (done.copied.length === 0 && done.left.length === 0 && !sqlite && json === null) {
    ctx.print(shownWords("dalbo: nothing to copy"));
  }
  return PASSED;
};

/** What `facts export` wrote: each kind's rows, and where. */
const printExported = (ctx: Context, { to, rows }: Exported): ReturnType<typeof refuse> => {
  const counts = countWords(rows);
  ctx.print(shownWords(`dalbo: exported ${counts} to ${to}`));
  return PASSED;
};

/** What `facts import` built: each kind's rows, where, which store, whose; and that it's checked. */
const printImported = (
  ctx: Context,
  { counts, into, kind, authors, ids, json }: Imported,
): ReturnType<typeof refuse> => {
  const rows = countWords(counts);
  const whose = authors.length === 0 ? "no one's" : authors.join(", ");
  ctx.print(shownWords(`dalbo: imported ${rows} into ${into}, as ${kind}, for ${whose}`));
  sayRewritten(ctx, { ids });
  const as = ids.size === 0 ? "the zip" : "the zip's rows rewritten";
  ctx.print(shownWords(`dalbo: checked: the store exports as ${as}`));
  if (json !== null) {
    const written = json.pages.filter(({ found }) => found === "written").length;
    const left = json.pages.length - written;
    const kept = left === 0 ? "" : `, ${String(left)} left as they are`;
    ctx.print(
      shownWords(
        `dalbo: the JSON store in ${json.root}/store, its pages written: ${String(written)}${kept}`,
      ),
    );
  }
  return PASSED;
};

/** Where `facts export` writes: a path, as given, read from where dalbo runs. */
/** The zip of command `command`, `facts export`'s to write or `facts import`'s to read. */
const zipOf = (command: "facts export" | "facts import") =>
  argumentOf(command, "zip", filePathSchema, filePathSchema.parse("facts.zip"));

/** `dalbo facts copy` (slice-002a2, Design 5): each fact another store lacks, copied there. */
export const FACTS_COPY = recorded(
  nameOf("facts copy"),
  merge(object({ author, relay }), WHY),
  async (ctx, asked, cwd) =>
    settle(ctx, await copyFacts(ctx, cwd, writeOf(asked)), (done) => printCopied(ctx, done)),
);

/** `dalbo facts migrate` (slice-003a2a, Design 5): the review's run, or a store rebuilt. */
export const FACTS_MIGRATE = recorded(
  nameOf("facts migrate"),
  merge(
    object({
      author,
      reviewed: valuedOf("reviewed", givenHashSchema, "HASH", givenHashSchema.parse("0")),
    }),
    WHY,
  ),
  async (ctx, asked, cwd) => {
    const args = writeOf(asked);
    return settle(ctx, await migrate(ctx, cwd, args, asked.reviewed ?? null), (said) =>
      printMigrated(ctx, said, shownWords(asMeOf(args.author))),
    );
  },
);

/** `dalbo facts export` (slice-003a2d): every row, to a zip. */
export const FACTS_EXPORT = recorded(
  nameOf("facts export"),
  merge(object({ zip: zipOf("facts export"), author, relay }), WHY),
  async (ctx, asked, cwd) => {
    const zip = filePathSchema.parse(resolve(cwd, asked.zip));
    return settle(ctx, await exportFacts(ctx, cwd, writeOf(asked), zip), (done) =>
      printExported(ctx, done),
    );
  },
);

/** `dalbo facts import` (slice-003a2d): a zip's rows, into a store new there. */
export const FACTS_IMPORT = recorded(
  nameOf("facts import"),
  merge(object({ zip: zipOf("facts import"), root, author, relay }), WHY),
  async (ctx, asked, cwd) => {
    const zip = filePathSchema.parse(resolve(cwd, asked.zip));
    const args = { ...writeOf(asked), root: asked.root ?? null };
    return settle(ctx, await importFacts(ctx, cwd, args, zip), (done) => printImported(ctx, done));
  },
);

/** The `facts` commands, read as one: Optique picks the one named, its words as they were. */
export const FACTS_GROUP = or(
  commandOf("facts copy", FACTS_COPY.parser),
  commandOf("facts migrate", FACTS_MIGRATE.parser),
  commandOf("facts export", FACTS_EXPORT.parser),
  commandOf("facts import", FACTS_IMPORT.parser),
);
