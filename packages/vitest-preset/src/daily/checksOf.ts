import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { CHECK_LIST, type ChecksOf, devCheckTypeSchema } from "./checkList.contract.ts";
import {
  type CheckCommandWord,
  checkCommandSchema,
  checkRowSchema,
  dailyKindSchema,
  runByCommandSchema,
} from "./checkWords.contract.ts";
import { type KindName, kindNameSchema } from "./kinds.ts";

/** What each command runs, read from the one list of the checks (slice-047a). */

/** A list of checks, each row as its schema has it: one that isn't right is refused as it's read. */
export const checkRowsSchema = z.array(checkRowSchema).readonly();
export type CheckRows = Inferred<typeof checkRowsSchema>;
export const CHECK_ROWS: CheckRows = checkRowsSchema.parse(CHECK_LIST);

/** The kinds of test a daily runs, in its order. */
export const DAILY_KINDS = dailyKindSchema.options.map((kind) => dailyKindSchema.parse(kind));
export type DailyKind = Inferred<typeof dailyKindSchema>;

const DAILY = checkCommandSchema.parse("daily");
/** A command as it's typed: the daily's by its name, whichever kind it has by the check. */
const commandOf = z.union([
  checkCommandSchema,
  z.strictObject({ daily: dailyKindSchema }).transform(() => DAILY),
]);
const kindOf = z.union([
  z.strictObject({ daily: dailyKindSchema }).transform(({ daily }) => daily),
  runByCommandSchema.transform(() => null),
]);

/** The rows a command runs, in the list's order. */
export const rowsRunBy = (rows: CheckRows, command: CheckCommandWord): CheckRows =>
  rows.filter(({ runs }) =>
    runs.some((run) => commandOf.parse(run) === checkCommandSchema.parse(command)),
  );
/** The rows a daily has a kind of test by: one, where the list is right. */
export const rowsOfKind = (rows: CheckRows, kind: DailyKind): CheckRows =>
  rows.filter(({ runs }) => runs.some((run) => kindOf.parse(run) === kind));

export const checksOf: ChecksOf = (command) =>
  rowsRunBy(CHECK_ROWS, command).map(({ name }) => devCheckTypeSchema.parse(name));

/** The check that runs each kind of test in a daily, in the daily's order. */
export const DAILY_CHECKS = DAILY_KINDS.flatMap((kind) =>
  rowsOfKind(CHECK_ROWS, kind).map(({ name }) => ({ kind, check: devCheckTypeSchema.parse(name) })),
);

/**
 * The kinds of test that no check runs, so nothing in a check would load them (slice-047c, Design 3): each whose check in the daily
 * `check:all` hasn't. `check` has the scenarios by another check, and `check:all` by the daily's.
 */
export const kindsNoCheckRuns = (rows: CheckRows = CHECK_ROWS): readonly KindName[] => {
  const run = new Set(rowsRunBy(rows, "check:all"));
  return DAILY_KINDS.filter((kind) => !rowsOfKind(rows, kind).some((row) => run.has(row))).map(
    (kind) => kindNameSchema.parse(kind),
  );
};
