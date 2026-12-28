import { type ShownWords, shownWords, shownWordsSchema } from "dalbo-brands";
import { heldStoreSchema } from "dalbo-facts";
import type { StoreUnreadable } from "dalbo-store-json";
import { z } from "zod";
import { sqliteNumberSchema, type StoreProblem, storeProblemSchema } from "dalbo-store-interface";
import { type ProblemSaid, type Trouble } from "./trouble.contract.ts";

/** What was wrong in a store, found in what was thrown, and said in dalbo's own words (slice-033d, Design 3): never the error's, which can quote what it was given. */

type SqliteNumber = Extract<StoreProblem, { readonly is: "sqlite" }>["number"];
type FileCode = Extract<StoreProblem, { readonly is: "file" }>["code"];

/** An error and each it was caused by, the outermost first. */
const causesOf = (thrown: Error): readonly Error[] =>
  thrown.cause instanceof Error ? [thrown, ...causesOf(thrown.cause)] : [thrown];

const ERROR_NAME = /^[A-Z][A-Za-z]{0,60}$/u;
/** An error's name, where it's shaped as one: it can be set to anything. */
export const nameOfError = ({ name }: Error): ShownWords =>
  shownWords(ERROR_NAME.test(name) ? name : "Error");

const numberedSchema = z.looseObject({ errcode: sqliteNumberSchema });
/** SQLite's number for it, whole, or for what caused it: Drizzle puts its own error round SQLite's. */
export const sqliteNumberIn = (thrown: Error): SqliteNumber | null =>
  causesOf(thrown).flatMap((each) => numberedSchema.safeParse(each).data?.errcode ?? [])[0] ?? null;

const COMPUTERS_CODE = /^E[A-Z0-9]{1,30}$/u;
const codedSchema = z.looseObject({
  code: shownWordsSchema.refine((code) => COMPUTERS_CODE.test(code)),
});

/** What's under them all. */
const under = (thrown: Error): Error =>
  thrown.cause instanceof Error ? under(thrown.cause) : thrown;

/** What was wrong, by the first of what was thrown and its causes that says; else by the name of what's under them all. */
export const problemIn = (thrown: Error): StoreProblem => {
  const number = sqliteNumberIn(thrown);
  if (number !== null) return { is: "sqlite", number };
  const [code] = causesOf(thrown).flatMap((each) => codedSchema.safeParse(each).data?.code ?? []);
  if (code !== undefined) return { is: "file", code };
  return { is: "other", name: nameOfError(under(thrown)) };
};

/** A line of the JSON store's that's no fact, by its log and its place in it, and never what's in it. */
export const lineProblem = ({ log, line }: StoreUnreadable): StoreProblem =>
  storeProblemSchema.parse({ is: "log-line", log, line });

/** A store whose files kept changing while they were read: nothing was thrown. */
export const KEPT_CHANGING: StoreProblem = { is: "other", name: shownWords("KeptChanging") };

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

export const problemSaid: ProblemSaid = (problem) => {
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

type Fault = Extract<Trouble, { readonly is: "store-fault" }>;
export type FaultCode = Fault["code"];
/** A store's fault as its refusal has it: which stores, one at least, and what was wrong. */
export type FaultFound = Pick<Fault, "stores" | "problem">;

/** Which of `compared` a difference is put down to: the one the rest agree without, or all of them where none can be told. */
export const storesAtFault = (
  odd: ReadonlySet<Fault["stores"][number]>,
  compared: Fault["stores"],
): Fault["stores"] => {
  const [one] = odd;
  const isOneOfMany = odd.size === 1 && one !== undefined && compared.length > 2;
  return heldStoreSchema.options.filter((store) =>
    isOneOfMany ? store === one : compared.includes(store) || odd.has(store),
  );
};
