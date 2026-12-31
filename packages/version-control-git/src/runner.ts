import { type Inferred, shownWords } from "dalbo-brands";
import type { BranchName, FilePath } from "dalbo-facts";
import {
  type Answer,
  type Failed,
  programSaidSchema,
  programWordSchema,
  type StartsProgram,
} from "dalbo-version-control";
import type { z } from "zod";
import { answered, onward, readAs } from "./answering.ts";

/** git started, by whatever starts a program, and what it said: the one place that has its name. */

export type Word = Inferred<typeof programWordSchema>;
export type Printed = Inferred<typeof programSaidSchema>;
/** How it ended, and what it printed. */
export type Ended = Awaited<ReturnType<StartsProgram>>;
/** What it was asked, and how that ended. */
export interface Asked {
  readonly args: readonly Word[];
  readonly result: Ended;
}
/** A word as this package writes it, branded as it goes. */
export type WordWritten = z.input<typeof programWordSchema>;

const GIT = programWordSchema.parse("git");

/** That it failed, in git's own words, or that it had none. */
export const failedAs = (args: readonly WordWritten[], { code, stderr }: Ended): Failed => {
  const words = stderr.trim();
  const said = words === "" ? "it said nothing" : words;
  return {
    is: "failed",
    said: shownWords(`git ${args.join(" ")} failed (exit ${String(code)}): ${said}`),
  };
};

/** What git printed, as it is; git's own words when it failed. */
export const printedBy = ({ args, result }: Asked): Answer<Printed> =>
  result.code === 0 ? answered(result.stdout) : failedAs(args, result);
/** The same, trimmed. */
export const outputOf = (asked: Asked): Answer<Printed> =>
  readAs(printedBy(asked), (said) => programSaidSchema.parse(said.trim()));

/** The same, or null where it ended 1 and said nothing, which is git's way to say there's none. */
export const answerOf = (asked: Asked): Answer<Printed | null> => {
  const { code, stdout, stderr } = asked.result;
  return code === 1 && stdout.trim() === "" && stderr.trim() === ""
    ? answered(null)
    : outputOf(asked);
};

/** A ref for a branch, in full, so a tag or a file of the same name can't be taken for it. */
export const headOf = (branch: BranchName): Word => programWordSchema.parse(`refs/heads/${branch}`);

type Asking<Came> = (
  cwd: FilePath,
  input: Printed | null,
  raw: readonly WordWritten[],
) => Promise<Answer<Came>>;
/** Git on whatever runs a program. It failed where it never ran, whichever of the three is asked. */
export interface Runner {
  /** Its end, as it is: one that ended badly is an answer here. */
  readonly run: Asking<Asked>;
  /** What it printed, as it is. */
  readonly printed: Asking<Printed>;
  /** What it printed, trimmed. */
  readonly git: (cwd: FilePath, ...raw: readonly WordWritten[]) => Promise<Answer<Printed>>;
}

/** That it never ran: it isn't there, or the folder is gone, which Node says in the same words, so both are named. */
const notStarted = (args: readonly Word[], cwd: FilePath, cause: Error): Failed => ({
  is: "failed",
  said: shownWords(`git ${args.join(" ")} couldn't be started in ${cwd}: ${cause.message}`),
});

/** Git started by `starts`. */
export const runnerOver = (starts: StartsProgram): Runner => {
  const run: Runner["run"] = (cwd, input, raw) => {
    const args = raw.map((arg) => programWordSchema.parse(arg));
    return starts([GIT, ...args], cwd, input).then(
      (result) => answered({ args, result }),
      (error: Error) => notStarted(args, cwd, error),
    );
  };
  return {
    run,
    printed: async (cwd, input, raw) => {
      const asked = await run(cwd, input, raw);
      return onward(asked, printedBy);
    },
    git: async (cwd, ...raw) => {
      const asked = await run(cwd, null, raw);
      return onward(asked, outputOf);
    },
  };
};

/** git that reads what's committed as it was committed, and nothing that a `git replace` has put in its place (slice-066, Design 9). */
export const asCommitted = ({ run, printed, git }: Runner): Runner => ({
  run: (cwd, input, raw) => run(cwd, input, ["--no-replace-objects", ...raw]),
  printed: (cwd, input, raw) => printed(cwd, input, ["--no-replace-objects", ...raw]),
  git: (cwd, ...raw) => git(cwd, "--no-replace-objects", ...raw),
});
