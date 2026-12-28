import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type Clock, type FilePath, filePathSchema, STORE_FILES } from "dalbo-facts";
import { suggested } from "#src/catalog/said.ts";
import { type CommandResult, faulted } from "#src/commands/result.ts";
import type { JudgedWhere } from "#src/commands/store/judged.ts";
import type { StoreVersion } from "#src/facts/layout/version.ts";
import { SQLITES } from "./faultWhere.ts";

/** A store's files set aside by hand, as a refusal prints it to be run: never deleted, and each by a name that says when. */

/** A time in a file's name: `20261213T082200Z`. */
const stamp = (now: ReturnType<Clock["now"]>) =>
  new Date(now).toISOString().replaceAll(/[-:]/gu, "").replace(/\.\d+/u, "");

/** A path in a printed command: in double quotes, `"`, `$`, `` ` `` and `\` escaped (choice 8). */
const quoted = (path: FilePath): ShownWords =>
  shownWords(`"${path.replaceAll(/["$`\\]/gu, String.raw`\$&`)}"`);

/**
 * The `mv` of each of `files`, one after another: a database first, then what SQLite keeps beside it. Each keeps its own end, `-wal` last, so
 * the ones set aside still belong together: SQLite finds a log by its database's whole name.
 */
export const setAside = (files: readonly FilePath[], now: ReturnType<Clock["now"]>): ShownWords => {
  const aside = `-aside-${stamp(now)}`;
  const moves = files.map((file) => {
    const to = filePathSchema.parse(file.replace(/(?=-wal$|-shm$)|$/u, aside));
    return `mv ${quoted(file)} ${quoted(to)}`;
  });
  return shownWords(moves.join(", then "));
};

/** SQLite's file moved aside, with what's beside it and why where there's anything, then filled again from the other stores. */
const filledAgain = (
  files: readonly FilePath[],
  now: ReturnType<Clock["now"]>,
  asMe: ShownWords,
): Message => {
  const withIt =
    files.length === 1
      ? ""
      : ", with what SQLite keeps beside it and would write over the new one,";
  const moves = `${setAside(files, now)}, then ${suggested("facts copy", [], asMe)}`;
  return message`move it aside${withIt} and fill it from the other store: ${commandLine(moves)}`;
};

/** SQLite's file, not a database: moved aside with what's beside it and filled again, or put back from a backup where it's the only store. */
export const unreadableRefusal = (
  version: Extract<StoreVersion, { readonly is: "unreadable" }>,
  { folder, asMe, now }: JudgedWhere,
  onlyStore: Message | null,
): CommandResult<never> => {
  const file = filePathSchema.parse(`${folder}/${STORE_FILES.sqlite}`);
  return faulted(
    "STORE_UNREADABLE",
    message`${value(file)} isn't a SQLite database: ${version.why}${lineBreak()}${onlyStore ?? filledAgain([file, ...version.beside], now(), asMe)}`,
    { stores: ["sqlite"], problem: version.problem, where: SQLITES, writing: null },
  );
};
