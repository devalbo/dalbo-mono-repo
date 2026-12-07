import type { ShownWords } from "dalbo-brands";
import { z } from "zod";

/**
 * The failures a command expects, and reports; a programming error throws instead. A closed set:
 * each slice adds the codes its commands report (the archive's dalbo has the rest).
 */
export const ERROR_CODES = [
  "AUTHOR_REQUIRED",
  "BRANCH_EXISTS",
  "BRANCH_NOT_FOUND",
  "NODE_TOO_OLD",
  "NOTHING_TO_SET",
  "ONTO_INVALID",
  "PLAN_EXISTS",
  "PLAN_INVALID",
  "ROOT_NOT_FOUND",
  "SLICE_INVALID",
  "SLICE_MOVE_INVALID",
  "SLICE_NOT_FOUND",
  "SLICE_STARTED",
  "STORE_WRITE_FAILED",
] as const;
export const errorCodeSchema = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/** A failure: its code, and what it says to the person who ran the command. */
export interface CommandError {
  readonly code: ErrorCode;
  readonly message: ShownWords;
}

export type CommandResult<T> =
  | { readonly success: true; readonly data: T }
  | { readonly success: false; readonly error: CommandError };

export const succeeded = <T>(data: T): CommandResult<T> => ({ success: true, data });

export const failed = <T>(code: ErrorCode, message: ShownWords): CommandResult<T> => ({
  success: false,
  error: { code, message },
});
