import { lineBreak, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { heldBy, type LockWaitMs, type StoreLockedOf } from "dalbo-facts";
import type { StoreUnwritableError } from "dalbo-store-interface";
import type { CommandError } from "#src/commands/result.ts";
import { SQLITES } from "./faultWhere.ts";

/** A wait in seconds, whatever its length, as slice-033's contract has it: `10 s`, `0.2 s`. */
export const waited = (ms: LockWaitMs): ShownWords => shownWords(`${String(ms / 1000)} s`);

/**
 * Another dalbo held the store folder's lock, or SQLite's, past the wait: said for every command, in
 * one place, by `runRecorded` (slice-033).
 */
export const lockedError = ({ folder, waitMs, wait }: StoreLockedOf): CommandError => ({
  code: "STORE_LOCKED",
  message: message`another dalbo has been using the store at ${value(folder)} for more than ${waited(waitMs)}${lineBreak()}who had it: ${heldBy(wait)}${lineBreak()}run this again once it's done`,
});

/**
 * A SQLite file, or what SQLite keeps beside it, that can't be written, found before SQLite opened it:
 * for a read too, since SQLite writes there to read (slice-031a, item 54). Said as `lockedError` is.
 */
export const unwritableError = ({ path, code }: StoreUnwritableError): CommandError => ({
  code: "STORE_WRITE_FAILED",
  fault: {
    stores: ["sqlite"],
    problem: { is: "file", code: shownWords(code) },
    where: SQLITES,
    writing: null,
  },
  message: message`${value(path)} can't be written, and SQLite needs to write there, even to read the store${lineBreak()}make it writable, then run this again`,
});
