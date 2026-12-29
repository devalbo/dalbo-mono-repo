import {
  type FileText,
  fileTextSchema,
  COMMANDS_RUN_KINDS,
  type DalboFacts,
  type FactOf,
  type Agent,
} from "dalbo-facts";
import { storeNamed, type StoreNamed } from "dalbo-store-interface";
import { type MeasuresWaiting, pendingLineSchema } from "./lockTimings.contract.ts";

/** A line of the pending files, read and written (slice-013a; slice-033a's measures with it). */

/** A run's measures, waiting, and the stores they're still to reach (null: every one). */
interface Waiting {
  readonly measures: MeasuresWaiting["measures"];
  readonly missing: readonly StoreNamed[] | null;
}

/** A run waiting: its row, whose it is, the stores it's still to reach (null: every one), and its measures. */
export interface PendingRow {
  readonly fact: FactOf<DalboFacts, "commandRan">;
  readonly author: Agent;
  readonly missing: readonly StoreNamed[] | null;
  readonly locks: Waiting | null;
}

/** The stores a line names, as they're told apart here; and back, so an older dalbo reads what this one wrote. */
const namedIn = (missing: MeasuresWaiting["missing"]) =>
  missing?.map((store) => storeNamed(store)) ?? null;
const lineNames = (missing: PendingRow["missing"]) => missing?.map(({ shown }) => shown) ?? null;

/** A line read back as a row; null for one torn or not dalbo's, which is dropped. */
export const pendingRowOf = (line: FileText): PendingRow | null => {
  try {
    const { fact: row, author, missing, locks } = pendingLineSchema.parse(JSON.parse(line));
    const { type: _type, ...fields } = row;
    return {
      author,
      missing: namedIn(missing),
      locks: locks === null ? null : { ...locks, missing: namedIn(locks.missing) },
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
      .map(({ locks, missing, ...row }) => {
        const line = { ...row, missing: lineNames(missing) };
        const measured =
          locks === null ? {} : { locks: { ...locks, missing: lineNames(locks.missing) } };
        return `${JSON.stringify({ ...line, ...measured })}\n`;
      })
      .join(""),
  );

/** A file's rows, a torn or foreign line dropped. */
export const rowsIn = (text: FileText): readonly PendingRow[] =>
  text
    .split("\n")
    .flatMap((line) => (line === "" ? [] : [pendingRowOf(fileTextSchema.parse(line))]))
    .filter((row): row is PendingRow => row !== null);
