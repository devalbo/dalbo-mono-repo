import { formatMessage } from "@optique/core/message";
import type { CommandError, CommandResult } from "../../src/commands/result.ts";

/**
 * An error as a person reads it with no styles: its code, and its message said plainly (Design 13's
 * messages, as a pipe or a test sees them).
 */
export const plainError = ({ code, message }: CommandError) => ({
  code,
  message: formatMessage(message, { quotes: false }),
});

/** A result with its error, if it failed, said plainly. */
export const plainResult = <T>(result: CommandResult<T>) =>
  result.success ? result : { success: false, error: plainError(result.error) };

/** What a command gave; the test fails, saying the refusal, where it was refused. */
export const dataOf = <T>(result: CommandResult<T>): T => {
  if (result.success) return result.data;
  throw new Error(`refused: ${result.error.code}, ${plainError(result.error).message}`);
};

/** A command's refusal; the test fails where it wasn't refused. */
export const errorOf = <T>(result: CommandResult<T>): CommandError => {
  if (!result.success) return result.error;
  throw new Error("it wasn't refused");
};
