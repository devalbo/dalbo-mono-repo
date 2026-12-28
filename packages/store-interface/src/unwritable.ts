import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { StoreLocked } from "dalbo-facts";

/** A store's file dalbo can't write, found before it's opened (slice-031a, item 54): why that's looked for is each store's own. */

/** What can't be written: the store's file, one beside it, or the folder they're in. */
export const unwritablePathSchema = defaultBranded("UnwritablePath", z.string().min(1)).schema();
export type UnwritablePath = Inferred<typeof unwritablePathSchema>;

export class StoreUnwritable extends Error {
  readonly path: UnwritablePath;

  constructor(path: UnwritablePath) {
    super(`${path} can't be written`);
    this.name = "StoreUnwritable";
    this.path = path;
  }
}

/**
 * Thrown on by whatever meets it, never said as that step's own failure: `runRecorded` refuses it, in
 * one place for every command.
 */
export const isForEveryCommand = <T>(thrown: T): thrown is T & (StoreLocked | StoreUnwritable) =>
  thrown instanceof StoreLocked || thrown instanceof StoreUnwritable;
