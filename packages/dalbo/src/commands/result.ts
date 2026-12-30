import { type Message, message } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import type { RowAt } from "dalbo-facts";
import { z } from "zod";
import type { FaultCode, FaultFound } from "#src/recording/trouble/problems.ts";

/**
 * The failures a command expects, and reports; a programming error throws instead. A closed set:
 * each slice adds the codes its commands report (the archive's dalbo has the rest).
 */
export const ERROR_CODES = [
  "AGENT_INVALID",
  "AGENT_NOT_YOU",
  "AGENT_REQUIRED",
  "ALREADY_SAID",
  "ASKS_NOBODY",
  "ASK_NOT_FOUND",
  "AUTHOR_REQUIRED",
  "BLOCK_NOT_FOUND",
  "BOX_NOT_IMPORTED",
  "BRANCH_EXISTS",
  "BRANCH_NOT_FOUND",
  "CHECKPOINT_CHANGED",
  "CHECKPOINT_MERGING",
  "CHECKPOINT_NOTHING",
  "CHECKPOINT_STAGED",
  "CHECKS_NEED_NEWER",
  "CHECKS_NOT_STARTED",
  "CHECKS_UNREADABLE",
  "CHECK_NOT_KNOWN",
  "CLANKER_REQUIRED",
  "CMD_LINE_REFUSED",
  "CONFIG_INVALID",
  "COMMIT_REFUSED",
  "COMMIT_UNKNOWN",
  "COMMAND_TOO_LONG",
  "LABEL_NOT_AT_ENTRY",
  "LABEL_NOT_HERE",
  "LABEL_NOT_YOURS",
  "LABEL_UNKNOWN",
  "MIGRATE_FAILED",
  "MIGRATE_HALF_DONE",
  "MIGRATE_NOT_REVIEWED",
  "MIGRATE_NOT_STARTED",
  "MIGRATE_ROW_INVALID",
  "MIGRATE_STORE_CHANGED",
  "MIGRATE_STORES_DIFFER",
  "DALBO_UNRELEASED",
  "EXPORT_EXISTS",
  "FOLDER_TAKEN",
  "GIT_BUSY",
  "IMPORT_CHECK_FAILED",
  "IMPORT_INVALID",
  "IMPORT_NOT_EMPTY",
  "IMPORT_OLDER",
  "IMPORT_WRONG_REPO",
  "JSON_STORE_REQUIRED",
  "NODE_TOO_OLD",
  "NOTHING_TO_SET",
  "NOT_BUILT",
  "NOT_ON_RECORDS",
  "ONTO_INVALID",
  "PATH_NOT_CHANGED",
  "PLAN_EXISTS",
  "PLAN_INVALID",
  "PLAN_WRITE_FAILED",
  "REASON_NEEDED",
  "REASON_NOT_TAKEN",
  "REFERENCE_NOT_YET",
  "RELAY_SLOW",
  "NO_CHECKS_SET",
  "NOT_OFFERED",
  "ROOT_NOT_FOUND",
  "ROOT_REQUIRED",
  "RUNS_UNREADABLE",
  "RUN_NOT_FOUND",
  "SETTING_NOT_FOUND",
  "SLICE_INVALID",
  "SLICE_MOVE_INVALID",
  "SLICE_NOT_FOUND",
  "SLICE_STARTED",
  "SLIK_NOT_FOUND",
  "SLIK_NOT_YOURS",
  "SLIK_UNKNOWN",
  "STORE_CONFIG_INVALID",
  "STORE_DIVERGED",
  "STORE_LOCKED",
  "STORE_MISSING",
  "STORE_NOT_SET_UP",
  "STORE_OLDER",
  "STORE_PARTWAY",
  "STORE_PARITY",
  "STORE_REQUIRED",
  "STORE_UNLISTED",
  "STORE_UNREADABLE",
  "STORE_WRITE_FAILED",
  "STORE_WRONG_REPO",
  "TEXT_REQUIRED",
  "TEXT_TOO_LONG",
  "TX_TO_SELF",
  "VALUE_INVALID",
  "WRITE_FINISHED",
] as const;
export const errorCodeSchema = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/**
 * A failure: its code, and what it says to the person who ran the command, as an Optique message
 * (slice-002a1's plan, Design 13): what was found, the options and commands it names, and what to
 * do, said in dalbo's styles where they're shown.
 */
interface Said {
  readonly message: Message;
  /**
   * What the command gives with its refusal, for its output: printed on stdout, the refusal then
   * on stderr, so `> file` keeps it (slice-002a1's plan, Design 21; devalbo: "Plan stdout, refusal
   * stderr").
   */
  readonly output?: ShownWords;
  /**
   * What was asked was written to one store before the other refused it, SQLite's taken and Evolu's
   * not (cl-rp1's finding 3 on slice-002a; slice-003a1 makes a write all or none in each store): a
   * command that goes on after its facts says what it didn't do.
   */
  readonly partly?: true;
  /** The row a store's fault was over, where that's known: for a report, and never said here (slice-033d). */
  readonly row?: RowAt;
  /** What a store's close threw after the refusal: said on stderr after it, never in its place (slice-033, C8). */
  readonly closeError?: ShownWords;
}

/** A store's fault, which always says which stores, and what was wrong: for a report (slice-033d, Design 3). */
export interface StoreFaulted extends Said {
  readonly code: FaultCode;
  readonly fault: FaultFound;
}
interface OtherError extends Said {
  readonly code: Exclude<ErrorCode, FaultCode>;
  readonly fault?: never;
}
export type CommandError = StoreFaulted | OtherError;

/** A command that couldn't do what was asked. */
export interface Refused {
  readonly success: false;
  readonly error: CommandError;
}

export type CommandResult<T> = { readonly success: true; readonly data: T } | Refused;

export const succeeded = <T>(data: T): CommandResult<T> => ({ success: true, data });

/** A failure, its words a message or (not moved over yet) plain words, and any output it gives. */
export const failed = (
  code: OtherError["code"],
  why: Message | ShownWords,
  output?: ShownWords,
): Refused => ({
  success: false,
  error: {
    code,
    message: typeof why === "string" ? message`${why}` : why,
    ...(output === undefined ? {} : { output }),
  },
});

/** A refusal that's a store's own fault. */
export interface Faulted extends Refused {
  readonly error: StoreFaulted;
}

/** A failure that's a store's own fault. */
export const faulted = (code: FaultCode, words: Message, fault: FaultFound): Faulted => ({
  success: false,
  error: { code, message: words, fault },
});
