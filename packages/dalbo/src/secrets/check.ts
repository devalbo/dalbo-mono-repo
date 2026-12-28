import { type ShownWords, shownWords, type CheckExit } from "dalbo-brands";
import {
  type FilePath,
  type FileText,
  fileTextSchema,
  type DalboFacts,
  type FieldName,
  fieldNameSchema,
  type KeptOf,
  type MeasureValue,
  measureValueSchema,
} from "dalbo-facts";
import {
  cliWordSchema,
  type CommandLine,
  commandLineSchema,
  quoted,
  splitWords,
} from "#src/cli/words.ts";
import { rowsOf } from "#src/commands/store/importRows.ts";
import { MANIFEST } from "#src/facts/export/manifest.ts";
import { filesOf } from "#src/facts/export/zip.ts";
import { pendingRowOf } from "#src/recording/usage/pendingLines.ts";
import { scrubLine, scrubText } from "#src/recording/scrub.ts";
import { linesOf, shownIn } from "#src/secrets/scan/matches.ts";
// Every command registered by name, as dalbo is when it runs, so a line is judged as its command.
import "#src/cli/commands.ts";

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
  | { readonly is: "read"; readonly lines: readonly ShownWords[]; readonly changed: MeasureValue };

type Fact = KeptOf<DalboFacts>["fact"];
type Ran = Extract<Fact, { readonly type: "commandRan" }>;
type Started = Extract<Fact, { readonly type: "runStarted" }>;
type Ended = Extract<Fact, { readonly type: "runEnded" }>;

/** Whether the scrubber would change a text judged by its shape alone. */
const textChanges = (text: CommandLine | Ran["invokedBecause"] | Ended["errorMessage"]): boolean =>
  text !== null && !Object.is(scrubText(text), text);

/** Whether it would change a line kept whole (`commandTyped`, `resolvedToCommand`), judged as its program's. */
const lineChanges = (text: Ran["commandTyped"] | Ran["resolvedToCommand"]): boolean => {
  if (text === null) return false;
  const line = commandLineSchema.parse(text);
  return scrubLine(line) !== line;
};

/** Whether it would change a block as its run keeps it: its name and `--`, then each line, judged as its own. */
const targetsChange = (text: Started["targetsTyped"]): boolean => {
  const line = commandLineSchema.parse(text);
  const words = splitWords(line);
  if (words === null) return textChanges(line);
  // Its name and `--` as they are; each line after, judged as its own.
  const kept = words.map((word, at) =>
    quoted(at < 2 ? word : cliWordSchema.parse(scrubLine(commandLineSchema.parse(word)))),
  );
  return kept.join(" ") !== line;
};

/** The fields a row of each kind holds that the scrubber judges, and whether it would change each. */
const fieldsOf = (
  fact: Fact,
): readonly { readonly field: FieldName; readonly changes: boolean }[] => {
  if (fact.type === "commandRan") {
    return [
      { field: fieldNameSchema.parse("commandTyped"), changes: lineChanges(fact.commandTyped) },
      {
        field: fieldNameSchema.parse("resolvedToCommand"),
        changes: lineChanges(fact.resolvedToCommand),
      },
      { field: fieldNameSchema.parse("invokedBecause"), changes: textChanges(fact.invokedBecause) },
    ];
  }
  if (fact.type === "runStarted") {
    return [
      { field: fieldNameSchema.parse("targetsTyped"), changes: targetsChange(fact.targetsTyped) },
    ];
  }
  if (fact.type === "runEnded") {
    return [
      { field: fieldNameSchema.parse("errorMessage"), changes: textChanges(fact.errorMessage) },
    ];
  }
  return [];
};

/** The fields of a fact the scrubber would change. */
const changedIn = (fact: Fact): readonly FieldName[] =>
  fieldsOf(fact).flatMap(({ field, changes }) => (changes ? [field] : []));

const refused = (why: ShownWords): Checked => ({ is: "refused", why });

const unreadable = (file: FilePath): ShownWords => shownWords(`${file} can't be read`);

/** An export's rows: counted by kind, each change named by its kind, its fact's id and its field. */
const exportRead = (
  zip: Uint8Array,
): { counts: readonly ShownWords[]; changes: readonly ShownWords[] } | ShownWords => {
  const files = filesOf(zip);
  if (files.is === "refused") return shownWords(`the export can't be read: ${files.why}`);
  // Its manifest set aside: the check reads its rows, whatever dalbo wrote it.
  const kinds = files.files.filter(({ name }) => name !== MANIFEST);
  const read = rowsOf(new Map(kinds.map(({ name, bytes }) => [name, bytes])));
  if (read.is === "refused") return shownWords(`the export can't be read: ${read.why}`);
  const rows = [...read.rows.byAuthor.values()].flat();
  if (rows.length === 0) return shownWords("the export has no row, so nothing was looked at");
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

const pendingRead = ({ file, text }: Given): FileRead | ShownWords => {
  if (text === null) return unreadable(file);
  let rows = 0;
  const changes = text.split("\n").flatMap((line, at) => {
    const row = line === "" ? null : pendingRowOf(fileTextSchema.parse(line));
    if (row === null) return [];
    rows += 1;
    return changedIn(row.fact).map((field) => shownWords(`  ${file}:${String(at + 1)}: ${field}`));
  });
  return { count: shownWords(`  ${file}: ${String(rows)} rows`), changes };
};

/** A text file (a message on `records`), judged by shape: counted by file, a change by line and kind (slice-024, A3). */
const textRead = ({ file, text }: Given): FileRead | ShownWords => {
  if (text === null) return unreadable(file);
  if (text === "") return shownWords(`${file} is empty, so nothing was looked at`);
  const changes = shownIn(file, text).map((line) => shownWords(line));
  return { count: shownWords(`  ${file}: ${String(linesOf(text).length)} lines`), changes };
};

/** What was read, then each change, or that there's none. */
const readOf = (counts: readonly ShownWords[], changes: readonly ShownWords[]): Checked => ({
  is: "read",
  lines: [
    ...counts,
    shownWords(
      changes.length === 0
        ? "nothing it would change"
        : `it would change ${String(changes.length)}:`,
    ),
    ...changes,
  ],
  changed: measureValueSchema.parse(changes.length),
});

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
      : refused(shownWords("a pending file is read beside an export"));
  }
  const fromExport = exportRead(zip);
  if (typeof fromExport === "string") return refused(fromExport);
  const fromPending = pending.map((given) => pendingRead(given));
  const fromTexts = texts.map((given) => textRead(given));
  const why = [...fromPending, ...fromTexts].find((read) => typeof read === "string");
  if (why !== undefined) return refused(why);
  const files = [...fromPending, ...fromTexts].filter((read) => typeof read !== "string");
  const changes = [...fromExport.changes, ...files.flatMap(({ changes: each }) => each)];
  return readOf(
    [
      shownWords("rows read, by kind:"),
      ...fromExport.counts,
      ...(files.length === 0 ? [] : [shownWords("by file:"), ...files.map(({ count }) => count)]),
    ],
    changes,
  );
};

/** Text files alone, no export: each changed line named by its file and line, the files counted. */
const textsOnly = (texts: readonly Given[]): Checked => {
  if (texts.length === 0)
    return refused(shownWords("nothing given to read: an export, or --text and its files"));
  const read = texts.map((given) => textRead(given));
  const why = read.find((each) => typeof each === "string");
  if (why !== undefined) return refused(why);
  const changes = read
    .filter((each) => typeof each !== "string")
    .flatMap(({ changes: each }) => each);
  return readOf([shownWords(`${String(texts.length)} files read`)], changes);
};

/** The check's exit: 0 when it read rows and would change none, 1 when it would change some, 2 refused. */
export const exitOf = (checked: Checked): CheckExit => {
  if (checked.is === "refused") return 2;
  return checked.changed === 0 ? 0 : 1;
};
