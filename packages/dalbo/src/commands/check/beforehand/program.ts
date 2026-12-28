import { shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, whyOf } from "dalbo-facts";
import {
  type Context,
  type ProcessOutput,
  type Tool,
  type ToolArg,
  toolArgSchema,
  toolSchema,
} from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { checksBySet, notStarted, offersIn } from "./asked.ts";
import type { ChecksBy, ChecksOffered } from "#src/commands/check/dalboCheck.contract.ts";

/** The program a worktree's checks are run by, and what it offers (slice-003a4, Design 1): its own, whichever dalbo asks. */

export interface ChecksProgram {
  readonly tool: Tool;
  /** Its first words, before what's asked of it. */
  readonly args: readonly ToolArg[];
  readonly offers: ChecksOffered;
}
/** The program alone, with nothing of what it offers. */
export type ProgramNamed = Omit<ChecksProgram, "offers">;
/** What of dalbo's outside it's found and asked with. */
export type ProgramOutside = Pick<Context, "files" | "processes">;

const manifestAt = async ({ files }: ProgramOutside, root: FilePath) => {
  const manifest = filePathSchema.parse(`${root}/package.json`);
  const isThere = await files.exists(manifest);
  return isThere ? files.readText(manifest) : null;
};

const namedBy = ([tool, ...args]: ChecksBy): ProgramNamed => ({
  tool: toolSchema.parse(tool),
  args: args.map((arg) => toolArgSchema.parse(arg)),
});

const OFFERS = toolArgSchema.parse("--offers");

/** Its answer, or why there's none: one that isn't there is refused as one that fails. */
const answered = async (
  { processes }: ProgramOutside,
  { tool, args }: ProgramNamed,
  root: FilePath,
): Promise<CommandResult<ProcessOutput["stdout"]>> => {
  try {
    const { code, stdout, stderr } = await processes.run(tool, [...args, OFFERS], root);
    return code === 0
      ? succeeded(stdout)
      : notStarted(shownWords(`asked for --offers, it ended ${String(code)}: ${stderr.trim()}`));
  } catch (error) {
    return notStarted(shownWords(whyOf(error)));
  }
};

export const programAt = async (
  outside: ProgramOutside,
  root: FilePath,
): Promise<CommandResult<ChecksProgram>> => {
  const manifest = await manifestAt(outside, root);
  const set = checksBySet(manifest);
  if (!set.success) return set;
  const named = namedBy(set.data);
  const answer = await answered(outside, named, root);
  if (!answer.success) return answer;
  const offers = offersIn(answer.data);
  return offers.success ? succeeded({ ...named, offers: offers.data }) : offers;
};
