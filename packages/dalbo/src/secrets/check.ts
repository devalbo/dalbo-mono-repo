import { type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, type FileText, fileTextSchema } from "../adapters/ports.ts";
import { cliWordSchema, commandLineSchema, quoted, splitWords } from "../cli/words.ts";
import { rowsOf } from "../commands/store/importRows.ts";
import { MANIFEST } from "../facts/export/manifest.ts";
import { filesOf } from "../facts/export/zip.ts";
import { type DalboFacts, type FieldName, fieldNameSchema } from "../facts/schema.ts";
import type { KeptOf } from "../facts/store.ts";
import { pendingRowOf } from "../recording/pending.ts";
import { scrubLine, scrubText } from "../recording/scrub.ts";
// Every command registered by name, as dalbo is when it runs, so a line is judged as its command.
import "../cli/commands.ts";

/**
 * `bin/scrubCheck.ts`'s judging (slice-012a, Design 4, before): the rows of an export, of pending
 * files and of text files, each field the scrubber judges judged as it would now. It says how many
 * rows it read, by kind and by file, so an empty read can't pass for a clean one, and which it would
 * change, by where they are and never by what's in them.
 */

/** A file the check was given: its path, and its text, or null when it couldn't be read. */
export interface Given {
  readonly file: FilePath;
  readonly text: FileText | null;
}

/** What the check found: refused, with why; or its lines, and how many rows it would change. */
export type Checked =
  | { readonly is: "refused"; readonly why: ShownWords }
  | { readonly is: "read"; readonly lines: readonly ShownWords[]; readonly changed: number };

/** A field's text, and what the scrubber would make of it. */
type Judge = (text: string) => string;

/** A line kept whole (`commandTyped`, `resolvedToCommand`), judged as its program's. */
const asLine: Judge = (text) => scrubLine(commandLineSchema.parse(text));

/** A block as its run keeps it: its name and `--`, then each line, judged as its own. */
const asTargets: Judge = (text) => {
  const words = splitWords(commandLineSchema.parse(text));
  if (words === null) return scrubText(text);
  // Its name and `--` as they are; each line after, judged as its own.
  return words
    .map((word, at) => quoted(cliWordSchema.parse(at < 2 ? word : asLine(word))))
    .join(" ");
};

/** The fields a row of each kind holds that the scrubber judges, and how. */
const fieldsOf = (
  fact: KeptOf<DalboFacts>["fact"],
): readonly {
  readonly field: FieldName;
  readonly text: string | null;
  readonly judge: Judge;
}[] => {
  if (fact.type === "commandRan") {
    return [
      { field: fieldNameSchema.parse("commandTyped"), text: fact.commandTyped, judge: asLine },
      {
        field: fieldNameSchema.parse("resolvedToCommand"),
        text: fact.resolvedToCommand,
        judge: asLine,
      },
      {
        field: fieldNameSchema.parse("invokedBecause"),
        text: fact.invokedBecause,
        judge: scrubText,
      },
    ];
  }
  if (fact.type === "runStarted") {
    return [
      { field: fieldNameSchema.parse("targetsTyped"), text: fact.targetsTyped, judge: asTargets },
    ];
  }
  if (fact.type === "runEnded") {
    return [
      { field: fieldNameSchema.parse("errorMessage"), text: fact.errorMessage, judge: scrubText },
    ];
  }
  return [];
};

/** The fields of a fact the scrubber would change. */
const changedIn = (fact: KeptOf<DalboFacts>["fact"]): readonly FieldName[] =>
  fieldsOf(fact).flatMap(({ field, text, judge }) =>
    text !== null && judge(text) !== text ? [field] : [],
  );

const refused = (why: string): Checked => ({ is: "refused", why: shownWords(why) });

/** An export's rows: counted by kind, each change named by its kind, its fact's id and its field. */
const exportRead = (
  zip: Uint8Array,
): { counts: readonly ShownWords[]; changes: readonly ShownWords[] } | string => {
  const files = filesOf(zip);
  if (files.is === "refused") return `the export can't be read: ${files.why}`;
  // Its manifest set aside: the check reads its rows, whatever dalbo wrote it.
  const kinds = files.files.filter(({ name }) => name !== MANIFEST);
  const read = rowsOf(new Map(kinds.map(({ name, bytes }) => [name, bytes])));
  if (read.is === "refused") return `the export can't be read: ${read.why}`;
  const rows = [...read.rows.byAuthor.values()].flat();
  if (rows.length === 0) return "the export has no row, so nothing was looked at";
  const counts = read.rows.counts
    .filter(({ count }) => count > 0)
    .map(({ type, count }) => shownWords(`  ${type}: ${String(count)}`));
  const changes = rows.flatMap(({ id, fact }) =>
    changedIn(fact).map((field) => shownWords(`  ${fact.type} ${id}: ${field}`)),
  );
  return { counts, changes };
};

/** A pending file's rows: counted by file, each change named by file, line and field. */
/** What a file of the check's gave: its count, and each change by where it is. */
interface FileRead {
  readonly count: ShownWords;
  readonly changes: readonly ShownWords[];
}

const pendingRead = ({ file, text }: Given): FileRead | string => {
  if (text === null) return `${file} can't be read`;
  let rows = 0;
  const changes = text.split("\n").flatMap((line, at) => {
    const row = line === "" ? null : pendingRowOf(fileTextSchema.parse(line));
    if (row === null) return [];
    rows += 1;
    return changedIn(row.fact).map((field) => shownWords(`  ${file}:${String(at + 1)}: ${field}`));
  });
  return { count: shownWords(`  ${file}: ${String(rows)} rows`), changes };
};

/** A text file (a message on `records`), judged whole by shape: counted by file, a change by line. */
const textRead = ({ file, text }: Given): FileRead | string => {
  if (text === null) return `${file} can't be read`;
  if (text === "") return `${file} is empty, so nothing was looked at`;
  // A last newline ends the last line; it doesn't start one.
  const lines = text.replace(/\n$/u, "").split("\n");
  const changes = lines.flatMap((line, at) =>
    scrubText(line) === line ? [] : [shownWords(`  ${file}:${String(at + 1)}`)],
  );
  return { count: shownWords(`  ${file}: ${String(lines.length)} lines`), changes };
};

/**
 * The check over an export's bytes, pending files and text files (Design 4; C3, an empty read judged
 * by what was given): an export with no row, or a file that can't be read, refused; an empty text
 * file refused; an empty pending file counted 0. With no export, its text files alone, counted
 * once (slice-022c, Design 4: before a push, over the files changed); nothing given at all, refused.
 */
export const checkOf = (
  zip: Uint8Array | null,
  pending: readonly Given[],
  texts: readonly Given[],
): Checked => {
  if (zip === null) {
    return pending.length === 0
      ? textsOnly(texts)
      : refused("a pending file is read beside an export");
  }
  const fromExport = exportRead(zip);
  if (typeof fromExport === "string") return refused(fromExport);
  const fromPending = pending.map((given) => pendingRead(given));
  const fromTexts = texts.map((given) => textRead(given));
  const why = [...fromPending, ...fromTexts].find((read) => typeof read === "string");
  if (why !== undefined) return refused(why);
  const files = [...fromPending, ...fromTexts].filter((read) => typeof read !== "string");
  const changes = [...fromExport.changes, ...files.flatMap(({ changes: each }) => each)];
  const lines: readonly (ShownWords | string)[] = [
    "rows read, by kind:",
    ...fromExport.counts,
    ...(files.length === 0 ? [] : ["by file:", ...files.map(({ count }) => count)]),
    changes.length === 0 ? "nothing it would change" : `it would change ${String(changes.length)}:`,
    ...changes,
  ];
  return { is: "read", lines: lines.map((line) => shownWords(line)), changed: changes.length };
};

/** Text files alone, no export: each changed line named by its file and line, the files counted. */
const textsOnly = (texts: readonly Given[]): Checked => {
  if (texts.length === 0)
    return refused("nothing given to read: an export, or --text and its files");
  const read = texts.map((given) => textRead(given));
  const why = read.find((each) => typeof each === "string");
  if (why !== undefined) return refused(why);
  const changes = read
    .filter((each) => typeof each !== "string")
    .flatMap(({ changes: each }) => each);
  const lines: readonly (ShownWords | string)[] = [
    `${String(texts.length)} files read`,
    changes.length === 0 ? "nothing it would change" : `it would change ${String(changes.length)}:`,
    ...changes,
  ];
  return { is: "read", lines: lines.map((line) => shownWords(line)), changed: changes.length };
};

/** The check's exit: 0 when it read rows and would change none, 1 when it would change some, 2 refused. */
export const exitOf = (checked: Checked): 0 | 1 | 2 => {
  if (checked.is === "refused") return 2;
  return checked.changed === 0 ? 0 : 1;
};
