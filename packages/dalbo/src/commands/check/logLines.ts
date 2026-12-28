import { type FileText, fileTextSchema } from "dalbo-facts";
import type { z } from "zod";
import {
  type CheckLogged,
  checkLoggedSchema,
  type RunLogged,
  runLoggedSchema,
} from "./dalboCheck.contract.ts";
import type { LogRead } from "./runsListed.contract.ts";

/** The two logs' lines, written and read (slice-003a4, Designs 3 and 13). One that can't be read is passed over, and counted. */

/** A line starts on one of its own, so one that was cut short before it costs itself and not this. */
export const loggedText = (line: RunLogged | CheckLogged): FileText =>
  fileTextSchema.parse(`\n${JSON.stringify(line)}\n`);

/** What a line says, or null for one cut short, or that isn't as `schema` has it. */
const lineRead = <S extends z.ZodType>(schema: S, line: FileText): z.output<S> | null => {
  try {
    return schema.parse(JSON.parse(line));
  } catch {
    return null;
  }
};

const linesOf = (text: FileText): readonly FileText[] =>
  text
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => fileTextSchema.parse(line));

/** The log of runs. A stage or an end of a run that never began is one more that can't be read: there's no saying whose it was. */
export const runsLogRead = (text: FileText): LogRead => {
  const all = linesOf(text);
  const read = all.map((line) => lineRead(runLoggedSchema, line)).filter((line) => line !== null);
  const began = new Set(read.flatMap((line) => (line.is === "began" ? [line.run] : [])));
  const lines = read.filter(({ run }) => began.has(run));
  return { lines, unreadable: all.length - lines.length };
};

export interface ChecksLogRead {
  readonly lines: readonly CheckLogged[];
  readonly unreadable: LogRead["unreadable"];
}
/** The log of each check's result. */
export const checksLogRead = (text: FileText): ChecksLogRead => {
  const all = linesOf(text);
  const lines = all
    .map((line) => lineRead(checkLoggedSchema, line))
    .filter((line) => line !== null);
  return { lines, unreadable: all.length - lines.length };
};
