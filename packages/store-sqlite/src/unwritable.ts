import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { StoreLocked } from "dalbo-facts";

/**
 * A SQLite file dalbo can't write, found before SQLite opens it (slice-031a, item 54). SQLite writes
 * beside a file even to read it: opened read only, it left a `-shm` read only too, and every command
 * after crashed, the file made writable again or not.
 */

/** What can't be written: the store's file, its `-wal` or `-shm`, or the folder they're in. */
export const unwritablePathSchema = defaultBranded("UnwritablePath", z.string().min(1)).schema();
export type UnwritablePath = Inferred<typeof unwritablePathSchema>;

/** The computer's code for a file, or its folder, that can't be written. */
export const unwritableCodeSchema = z.enum(["EACCES", "EPERM", "EROFS"]);
export type UnwritableCode = Inferred<typeof unwritableCodeSchema>;

/** What asking for one throws. */
export const unwritableErrorSchema = z.object({ code: unwritableCodeSchema });

export class StoreUnwritable extends Error {
  readonly path: UnwritablePath;
  readonly code: UnwritableCode;

  constructor(path: UnwritablePath, code: UnwritableCode) {
    super(`${path} can't be written`);
    this.name = "StoreUnwritable";
    this.path = path;
    this.code = code;
  }
}

/**
 * Thrown on by whatever meets it, never said as that step's own failure: `runRecorded` refuses it, in
 * one place for every command.
 */
export const isForEveryCommand = (thrown: unknown): thrown is StoreLocked | StoreUnwritable =>
  thrown instanceof StoreLocked || thrown instanceof StoreUnwritable;
