import { type FileText, fileTextSchema } from "../../facts/basics/paths.ts";
import { COMMANDS_RUN_KINDS } from "../../facts/kinds/commandsRun.ts";
import type { DalboFacts, FactOf } from "../../facts/schema.ts";
import type { Agent } from "../../facts/sliceSchema.ts";
import type { HeldStore } from "../../facts/storeWhere.ts";
import { type MeasuresWaiting, pendingLineSchema } from "./lockTimings.contract.ts";

/** A line of the pending files, read and written (slice-013a; slice-033a's measures with it). */

/** A run waiting: its row, whose it is, the stores it's still to reach (null: every one), and its measures. */
export interface PendingRow {
  readonly fact: FactOf<DalboFacts, "commandRan">;
  readonly author: Agent;
  readonly missing: readonly HeldStore[] | null;
  readonly locks: MeasuresWaiting | null;
}

/** A line read back as a row; null for one torn or not dalbo's, which is dropped. */
export const pendingRowOf = (line: FileText): PendingRow | null => {
  try {
    const { fact: row, ...rest } = pendingLineSchema.parse(JSON.parse(line));
    const { type: _type, ...fields } = row;
    return {
      ...rest,
      fact: { ...COMMANDS_RUN_KINDS.commandRan.parse(fields), type: "commandRan" },
    };
  } catch {
    return null;
  }
};

/** Rows as lines, `locks` left out where there are none, so an older dalbo still reads the line as its own. */
export const linesOf = (rows: readonly PendingRow[]): FileText =>
  fileTextSchema.parse(
    rows
      .map(({ locks, ...row }) => `${JSON.stringify(locks === null ? row : { ...row, locks })}\n`)
      .join(""),
  );

/** A file's rows, a torn or foreign line dropped. */
export const rowsIn = (text: FileText): readonly PendingRow[] =>
  text
    .split("\n")
    .flatMap((line) => (line === "" ? [] : [pendingRowOf(fileTextSchema.parse(line))]))
    .filter((row): row is PendingRow => row !== null);
