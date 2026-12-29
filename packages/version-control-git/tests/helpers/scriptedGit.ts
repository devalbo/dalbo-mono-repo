import type { Inferred } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import {
  programExitSchema,
  programSaidSchema,
  programWordSchema,
  type StartsProgram,
} from "dalbo-version-control";
import type { z } from "zod";
import { type Runner, runnerOver } from "dalbo-version-control-git";

/** A git that answers each command from a script, and what it was asked: no test of this package's starts git. */

type Ended = Awaited<ReturnType<StartsProgram>>;
type Text = z.input<typeof programSaidSchema>;
type Exit = z.input<typeof programExitSchema>;

/** It ended well, and printed so. */
export const printed = (stdout: Text): Ended => ({
  code: programExitSchema.parse(0),
  stdout: programSaidSchema.parse(stdout),
  stderr: programSaidSchema.parse(""),
});
/** It ended with `code`, and said so on stderr. */
export const ended = (code: Exit, stderr: Text): Ended => ({
  ...printed(""),
  code: programExitSchema.parse(code),
  stderr: programSaidSchema.parse(stderr),
});
/** The same, with something on stdout too. */
export const endedWith = (code: Exit, stdout: Text, stderr: Text): Ended => ({
  ...ended(code, stderr),
  stdout: programSaidSchema.parse(stdout),
});

/** A command it was asked, its words joined by spaces, where, and what it was given on stdin. */
export interface Seen {
  readonly command: Inferred<typeof programWordSchema>;
  readonly cwd: FilePath;
  readonly input: Inferred<typeof programSaidSchema> | null;
}
export interface GitAsked {
  readonly runner: Runner;
  readonly seen: readonly Seen[];
}

/** git by whatever `answer` makes of each command; one it makes nothing of fails the test. */
export const gitThat = (answer: (asked: Seen, times: Exit) => Ended | null): GitAsked => {
  const seen: Seen[] = [];
  const runner = runnerOver(([program, ...words], cwd, input) => {
    const command = programWordSchema.parse(words.join(" "));
    const times = seen.filter((each) => each.command === command).length;
    const asked = { command, cwd, input };
    seen.push(asked);
    const said = program === "git" ? answer(asked, times) : null;
    return said === null
      ? Promise.reject(new Error(`unscripted: ${String(program)} ${command}`))
      : Promise.resolve(said);
  });
  return { runner, seen };
};

/** What it answers a command: each in order, the last again. */
type Script = Readonly<Record<PropertyKey, Ended | readonly Ended[]>>;
export const scripted = (script: Script): GitAsked =>
  gitThat(({ command }, times) => {
    const answers = [script[command] ?? []].flat();
    return answers[times] ?? answers.at(-1) ?? null;
  });

/** The commands alone, in order. */
export const commandsOf = ({ seen }: Pick<GitAsked, "seen">): readonly Seen["command"][] =>
  seen.map(({ command }) => command);
