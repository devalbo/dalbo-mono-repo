import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { TAG_GROUPS, TaggedInFile, Tagged, TestFile } from "../tags/tags.contract.ts";

/** What QUICK-01c and QUICK-06 are written to, asked for in slice-031g's contract (cl-rv1/392). */

/** Where a value is in what an entry exports, as `DALBO_SQLITE.facts`. */
export const exportPathSchema = defaultBranded("ExportPath", z.string().min(1)).schema();
export type ExportPath = Inferred<typeof exportPathSchema>;
export const valuesTextSchema = defaultBranded("ValuesText", z.string()).schema();
/**
 * What an entry exports by value, written out whole: the same for the same values, other for any other. `left`: those
 * that can't be written and are named; `refused`, any other that can't be.
 */
export type ValuesWritten = (
  entry: Readonly<Record<string, unknown>>,
  left: ReadonlySet<ExportPath>,
) => { readonly text: Inferred<typeof valuesTextSchema>; readonly refused: readonly ExportPath[] };

type Command = Inferred<(typeof TAG_GROUPS)["command"]>;
/** Each command that hasn't one `quick+` scenario that runs, with those it has: none, or two and more. */
export type NotOnceQuick = (
  files: ReadonlyMap<TestFile, TaggedInFile>,
  commands: ReadonlySet<Command>,
) => readonly {
  readonly command: Command;
  readonly at: readonly Pick<Tagged, "file" | "line">[];
}[];
