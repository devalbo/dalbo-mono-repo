import { type ShownWords, shownWords } from "dalbo-brands";
import { sqliteNumberSchema, type StoreProblem } from "#src/storeProblem.ts";

/** What was wrong in a store, said in dalbo's own words (slice-033d, Design 3), beside the kinds of problem there are. */

type SqliteNumber = Extract<StoreProblem, { readonly is: "sqlite" }>["number"];
type FileCode = Extract<StoreProblem, { readonly is: "file" }>["code"];

/** What SQLite's numbers mean here: one of its own that's told apart, or the kind it's of, its low byte. */
const SQLITE_SAID: ReadonlyMap<SqliteNumber, ShownWords> = new Map(
  [
    { number: 5, said: "another connection was using it" },
    { number: 6, said: "another connection was using it" },
    { number: 8, said: "it can't be written" },
    { number: 10, said: "the computer couldn't read or write it" },
    { number: 11, said: "it's damaged" },
    { number: 13, said: "the disk is full" },
    { number: 14, said: "it couldn't be opened" },
    { number: 19, said: "one of its rules refused the row" },
    { number: 26, said: "it isn't a SQLite database" },
    { number: 1811, said: "a trigger refused the row" },
  ].map(({ number, said }) => [sqliteNumberSchema.parse(number), shownWords(said)]),
);

const FILE_SAID: ReadonlyMap<FileCode, ShownWords> = new Map(
  [
    { code: "EACCES", said: "it isn't allowed" },
    { code: "EIO", said: "the disk couldn't be read or written" },
    { code: "EMFILE", said: "too many files are open" },
    { code: "ENOENT", said: "it isn't there" },
    { code: "ENOSPC", said: "the disk is full" },
    { code: "EPERM", said: "it isn't allowed" },
    { code: "EROFS", said: "the disk can only be read" },
  ].map(({ code, said }) => [shownWords(code), shownWords(said)]),
);

const withWhy = (what: ShownWords, why: ShownWords | undefined): ShownWords =>
  why === undefined ? what : shownWords(`${what}: ${why}`);

const sqliteSaid = (number: SqliteNumber): ShownWords => {
  const kind = sqliteNumberSchema.safeParse(number % 256).data ?? number;
  const why = SQLITE_SAID.get(number) ?? SQLITE_SAID.get(kind);
  return withWhy(shownWords(`SQLite error ${number}`), why);
};

/** A problem in dalbo's own words: never the error's, which can quote what it was given. */
export const problemSaid = (problem: StoreProblem): ShownWords => {
  switch (problem.is) {
    case "sqlite":
      return sqliteSaid(problem.number);
    case "file":
      return withWhy(shownWords(`file error ${problem.code}`), FILE_SAID.get(problem.code));
    case "log-line":
      return shownWords(`line ${problem.line} of ${problem.log} is no fact`);
    case "differ":
      return shownWords(problem.facts === 1 ? "1 fact differs" : `${problem.facts} facts differ`);
    case "other":
      return shownWords(`an error named ${problem.name}`);
  }
};
