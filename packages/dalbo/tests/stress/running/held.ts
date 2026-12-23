import { execFile } from "node:child_process";
import { join } from "node:path";
import type { FilePath } from "dalbo-facts";
import { z } from "zod";
import { envIn } from "../../helpers/realDalbo.ts";
import { storeSetNameSchema, type StressRow } from "../judging/daily.contract.ts";

/**
 * What each store of a stress case has, every row, read past dalbo's commands (slice-031e): by a process of its own,
 * `heldNow.ts`, since Evolu keeps an author's database by its name as long as a process lives, and every try's is a
 * copy with the same names. Read in the test's own, each copy gave the first one's rows.
 */

export type StoreSet = StressRow["storeSet"];
export type OneStore = Exclude<StoreSet, "all-together">;
export const storesOf = (set: StoreSet): readonly OneStore[] =>
  set === "all-together" ? ["sqlite", "evolu", "jsonl-fs"] : [set];

export const rowSchema = z.looseObject({ id: z.string(), type: z.string() });
export type Row = z.infer<typeof rowSchema>;
export type HeldRows = ReadonlyMap<OneStore, readonly Row[]>;
const heldSchema = z.array(
  z.tuple([storeSetNameSchema.exclude(["all-together"]), z.array(rowSchema)]),
);

const READER = join(import.meta.dirname, "heldNow.ts");
/** What the reader prints; one that fails is a fault of the test. */
const printed = (workspace: FilePath, set: StoreSet): Promise<string> =>
  new Promise((resolve, reject) => {
    const options = { env: envIn(workspace, {}), maxBuffer: Number.POSITIVE_INFINITY };
    execFile(process.execPath, [READER, workspace, set], options, (failed, stdout, stderr) => {
      if (failed === null) resolve(stdout);
      else reject(new Error(stderr, { cause: failed }));
    });
  });

export const heldIn = async (workspace: FilePath, set: StoreSet): Promise<HeldRows> =>
  new Map(heldSchema.parse(JSON.parse(await printed(workspace, set))));
