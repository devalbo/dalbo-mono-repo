import { type ShownWords, shownWords, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { sqliteNumberSchema, type StoreProblem } from "./storeProblem.ts";

/** What was wrong in a store, found in what was thrown (slice-033d, Design 3): by a number, a code or a name, never the error's own words, which can quote what it was given. */

type SqliteNumber = Extract<StoreProblem, { readonly is: "sqlite" }>["number"];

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

/** A store whose files kept changing while they were read: nothing was thrown. */
export const KEPT_CHANGING: StoreProblem = { is: "other", name: shownWords("KeptChanging") };
