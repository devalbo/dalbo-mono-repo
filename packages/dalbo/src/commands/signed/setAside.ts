import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type Clock, type FilePath, filePathSchema, STORE_FILES } from "dalbo-facts";
import { suggested } from "#src/catalog/said.ts";
import { failed, faulted, type Refused } from "#src/commands/result.ts";
import type { JudgedWhere } from "#src/commands/store/judged.ts";
import type { StoreVersion } from "#src/facts/layout/version.ts";
import { ONE_DATABASE, type StoreNamed } from "dalbo-store-interface";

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

/** Why more than SQLite's file is moved, where there's anything beside it. */
const withIt = (files: readonly FilePath[]): ShownWords =>
  shownWords(
    files.length === 1 ? "" : ", with what SQLite keeps beside it and would write over the new one",
  );

/** SQLite's file moved aside, with what's beside it, for a store made where it was. */
export const movedAside = (files: readonly FilePath[], now: ReturnType<Clock["now"]>): Message =>
  message`move it aside${withIt(files)}: ${commandLine(setAside(files, now))}, then run this again`;

/** SQLite's file moved aside, with what's beside it, then filled again from the other stores. */
const filledAgain = (
  files: readonly FilePath[],
  now: ReturnType<Clock["now"]>,
  asMe: ShownWords,
): Message => {
  const moves = `${setAside(files, now)}, then ${suggested("facts copy", [], asMe)}`;
  return message`move it aside${withIt(files)}${files.length === 1 ? "" : ","} and fill it from the other store: ${commandLine(moves)}`;
};

/** A SQLite file that's there and is no store: SQLite can't read it, or there's none of dalbo's list in it. */
export type NoStore = Extract<StoreVersion, { readonly is: "unreadable" | "not-dalbos" }>;

/** What a file that's no store is refused with: what SQLite keeps beside it, and what to do where it's the only store. */
interface Aside {
  /** Which store it was to be. */
  readonly named: StoreNamed;
  readonly beside: readonly FilePath[];
  readonly onlyStore: Message | null;
}

/** SQLite's file, no store: moved aside with what's beside it and filled again, or put back from a backup where it's the only store. */
export const noStoreRefusal = (
  version: NoStore,
  { folder, asMe, now }: JudgedWhere,
  { named, beside, onlyStore }: Aside,
): Refused => {
  const file = filePathSchema.parse(`${folder}/${STORE_FILES.sqlite}`);
  const advice = onlyStore ?? filledAgain([file, ...beside], now(), asMe);
  if (version.is === "not-dalbos") {
    return failed(
      "STORE_MISSING",
      message`${value(file)} has nothing of dalbo's in it, and ${STORE_FILES.config} says it was made: it's empty, or somebody else's${lineBreak()}${advice}`,
    );
  }
  return faulted(
    "STORE_UNREADABLE",
    message`${value(file)} isn't a SQLite database: ${version.why}${lineBreak()}${advice}`,
    { stores: [named.shown], problem: version.problem, where: ONE_DATABASE, writing: null },
  );
};
