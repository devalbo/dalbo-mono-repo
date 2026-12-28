import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { FACT_TYPES, type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { z } from "zod";
import { storeSetNameSchema, type StressRow } from "#tests/stress/judging/daily.contract.ts";
import { printedBy } from "#tests/stress/running/byItself.ts";

/**
 * What each store of a stress case has, every row, read past dalbo's commands (slice-031e): by a process of its own,
 * `heldNow.ts`, since Evolu keeps an author's database by its name as long as a process lives, and every try's is a
 * copy with the same names. Read in the test's own, each copy gave the first one's rows.
 */

export type StoreSet = StressRow["storeSet"];
export type OneStore = Exclude<StoreSet, "all-together">;
export const storesOf = (set: StoreSet): readonly OneStore[] =>
  set === "all-together" ? ["sqlite", "evolu", "jsonl-fs"] : [set];

/** A row of any kind, by its ID and its kind; its other fields are read by whoever asks for one of them. */
export const rowSchema = z.looseObject({
  id: defaultBranded("StressRowId", z.string().min(1)).schema(),
  type: z.enum(FACT_TYPES),
});
export type Row = Inferred<typeof rowSchema>;
export type HeldRows = ReadonlyMap<OneStore, readonly Row[]>;
const heldSchema = z.array(
  z.tuple([storeSetNameSchema.exclude(["all-together"]), z.array(rowSchema)]),
);

const READER = filePathSchema.parse(join(import.meta.dirname, "heldNow.ts"));

export const heldIn = async (workspace: FilePath, set: StoreSet): Promise<HeldRows> => {
  const printed = await printedBy([READER, workspace, fileTextSchema.parse(set)], () =>
    Promise.resolve(),
  );
  return new Map(heldSchema.parse(JSON.parse(printed)));
};
