import { type Inferred, shownWords } from "dalbo-brands";
import type { BranchName, FilePath } from "dalbo-facts";
import {
  programSaidSchema,
  programWordSchema,
  type StartsProgram,
  VersionControlFailedError,
} from "dalbo-version-control";
import type { z } from "zod";

/** git started, by whatever starts a program, and what it said: the one place that has its name. */

export type Word = Inferred<typeof programWordSchema>;
export type Printed = Inferred<typeof programSaidSchema>;
/** How it ended, and what it printed. */
export type Ended = Awaited<ReturnType<StartsProgram>>;
/** A word as this package writes it, branded as it goes. */
export type WordWritten = z.input<typeof programWordSchema>;

const GIT = programWordSchema.parse("git");

/** That it failed, in git's own words, or that it had none. */
export const failedAs = (
  args: readonly Word[],
  { code, stderr }: Ended,
): VersionControlFailedError => {
  const words = stderr.trim();
  const said = words === "" ? "it said nothing" : words;
  return new VersionControlFailedError(
    shownWords(`git ${args.join(" ")} failed (exit ${String(code)}): ${said}`),
  );
};

/** What git printed, as it is; a throw with git's own words when it failed. */
export const printedBy = (args: readonly Word[], ended: Ended): Printed => {
  // fails loudly: git failed, and its own words say how
  if (ended.code !== 0) throw failedAs(args, ended);
  return ended.stdout;
};
/** The same, trimmed. */
export const outputOf = (args: readonly Word[], ended: Ended): Printed =>
  programSaidSchema.parse(printedBy(args, ended).trim());

/** The same, or null where it ended 1 and said nothing, which is git's way to say there's none. */
export const answerOf = (args: readonly Word[], ended: Ended): Printed | null =>
  ended.code === 1 && ended.stdout.trim() === "" && ended.stderr.trim() === ""
    ? null
    : outputOf(args, ended);

/** A ref for a branch, in full, so a tag or a file of the same name can't be taken for it. */
export const headOf = (branch: BranchName): Word => programWordSchema.parse(`refs/heads/${branch}`);

/** Git on whatever runs a program: its end as it is, or its output, failing loudly. */
export interface Runner {
  readonly run: (
    cwd: FilePath,
    input: Printed | null,
    raw: readonly WordWritten[],
  ) => Promise<{ readonly args: readonly Word[]; readonly result: Ended }>;
  readonly git: (cwd: FilePath, ...raw: readonly WordWritten[]) => Promise<Printed>;
}

/** That it never ran: it isn't there, or the folder is gone, which Node says in the same words, so both are named. */
const notStarted = (
  args: readonly Word[],
  cwd: FilePath,
  cause: Error,
): VersionControlFailedError =>
  new VersionControlFailedError(
    shownWords(`git ${args.join(" ")} couldn't be started in ${cwd}: ${cause.message}`),
    cause,
  );

/** Git started by `starts`. */
export const runnerOver = (starts: StartsProgram): Runner => {
  const run: Runner["run"] = async (cwd, input, raw) => {
    const args = raw.map((arg) => programWordSchema.parse(arg));
    const result = await starts([GIT, ...args], cwd, input).catch((error: Error) => {
      // fails loudly: git isn't there, or the folder is gone
      throw notStarted(args, cwd, error);
    });
    return { args, result };
  };
  return {
    run,
    git: async (cwd, ...raw) => {
      const { args, result } = await run(cwd, null, raw);
      return outputOf(args, result);
    },
  };
};

/** git that reads what's committed as it was committed, and nothing that a `git replace` has put in its place (slice-066, Design 9). */
export const asCommitted = ({ run, git }: Runner): Runner => ({
  run: (cwd, input, raw) => run(cwd, input, ["--no-replace-objects", ...raw]),
  git: (cwd, ...raw) => git(cwd, "--no-replace-objects", ...raw),
});
