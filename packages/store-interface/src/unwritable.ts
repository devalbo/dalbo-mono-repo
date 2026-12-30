import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type HeldStore, StoreLocked } from "dalbo-facts";
import { storeNamed } from "#src/saying/named.ts";
import { StoreListDiffersError } from "#src/listing/listHeldTo.ts";
import type { StoreNamed } from "./storeSays.contract.ts";

/** A store's file dalbo can't write, found before it's opened (slice-031a, item 54): why that's looked for is each store's own. */

/** What can't be written: the store's file, one beside it, or the folder they're in. */
export const unwritablePathSchema = defaultBranded("UnwritablePath", z.string().min(1)).schema();
export type UnwritablePath = Inferred<typeof unwritablePathSchema>;

/** The computer's code for a file, or its folder, that can't be written. */
export const unwritableCodeSchema = z.enum(["EACCES", "EPERM", "EROFS"]);
export type UnwritableCode = Inferred<typeof unwritableCodeSchema>;

/** What asking for one throws. */
export const unwritableErrorSchema = z.object({ code: unwritableCodeSchema });

export class StoreUnwritableError extends Error {
  /** Which store it's of, as whoever words it is given it. */
  readonly named: StoreNamed;
  readonly path: UnwritablePath;
  readonly code: UnwritableCode;

  constructor(store: HeldStore, path: UnwritablePath, code: UnwritableCode) {
    super(`${path} can't be written`);
    this.name = "StoreUnwritableError";
    this.named = storeNamed(store);
    this.path = path;
    this.code = code;
  }
}

/**
 * Thrown on by whatever meets it, never said as that step's own failure: one that's held or can't be written `runRecorded` refuses, in
 * one place for every command, and one whose list isn't this dalbo's, whoever opened it (slice-062).
 */
export const isForEveryCommand = <T>(
  thrown: T,
): thrown is T & (StoreLocked | StoreUnwritableError | StoreListDiffersError) =>
  [StoreLocked, StoreUnwritableError, StoreListDiffersError].some((each) => thrown instanceof each);
