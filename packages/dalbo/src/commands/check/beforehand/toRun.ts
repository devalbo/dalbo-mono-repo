import type { FilePath } from "dalbo-facts";
import type { ToolArg } from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { askedOf, type CheckAsked, type CheckTyped } from "./asked.ts";
import { askedWords } from "./askedWords.ts";
import { programAt, type ProgramNamed, type ProgramOutside } from "./program.ts";

/** The repo's program, with every word it's to be started with, by what was typed; or why it can't be (slice-003a4, Designs 1 and 6). */

/** What was typed, and what's the program's alone, handed through. */
export interface WordsTyped extends CheckTyped {
  readonly through: readonly ToolArg[];
}

export interface ToRun extends ProgramNamed {
  readonly before: CheckAsked["before"];
}

export const toRunAt = async (
  ctx: ProgramOutside,
  root: FilePath,
  { through, ...typed }: WordsTyped,
): Promise<CommandResult<ToRun>> => {
  const program = await programAt(ctx, root);
  if (!program.success) return program;
  const { tool, args, offers } = program.data;
  const asked = askedOf(offers, typed);
  if (!asked.success) return asked;
  const { before } = asked.data;
  return succeeded({ tool, args: [...args, ...askedWords(asked.data, through)], before });
};
