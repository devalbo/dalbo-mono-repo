import {
  type Context,
  type Paint,
  type ProcessOutput,
  type Processes,
  type ToolArg,
  type ToolInput,
  toolOutputSchema,
} from "#src/adapters/ports.ts";
import { checksStoodIn } from "#tests/helpers/across/checks/checksStoodIn.ts";
import { type ShownWords } from "dalbo-brands";
import { printSteps } from "#src/commands/starting/printSteps.ts";
import { gitAsked, gitBranchesBy } from "#src/adapters/git/git.ts";
import { exitCodeSchema, pidSchema } from "dalbo-facts";

/**
 * Version control in git, on processes that answer each git command from a script: no real git runs
 * (AGENTS.md). Each test says what git prints for the commands it's asked, and what it was asked.
 */

export const out = (stdout: unknown, code: unknown = 0, stderr: unknown = ""): ProcessOutput => ({
  code: exitCodeSchema.parse(code),
  stdout: toolOutputSchema.parse(stdout),
  stderr: toolOutputSchema.parse(stderr),
});

/** What git answers a command, by its arguments joined with spaces; unknown ones fail the test. */
type Script = Readonly<Record<PropertyKey, ProcessOutput>>;

/** Version control in git over scripted processes, recording each command, its stdin, and what it printed. */
export const scripted = (script: Script, paint: Paint = (_style, words) => words) => {
  const seen: { readonly args: readonly ToolArg[]; readonly input: ToolInput | null }[] = [];
  const printed: ShownWords[] = [];
  const processes: Processes = {
    ...noProcesses(),
    run: (_tool, args, _cwd, input = null) => {
      seen.push({ args, input });
      const answer = script[args.join(" ")];
      return answer === undefined
        ? Promise.reject(new Error(`unscripted: git ${args.join(" ")}`))
        : Promise.resolve(answer);
    },
  };
  const print = (words: ShownWords): void => {
    printed.push(words);
  };
  const branches = gitBranchesBy(processes, printSteps(print, paint));
  return { ...gitAsked(processes), branches, seen, printed };
};

/** The fake's own process, always running. */
export const FAKE_PID = pidSchema.parse(4242);

/**
 * Processes that run nothing (a test that runs none fails when one is run): the fake's own, and
 * those `running` names, still running; every other gone.
 */
export const noProcesses = (running: readonly unknown[] = []): Processes => ({
  run: () => Promise.reject(new Error("the fake runs no processes")),
  pid: FAKE_PID,
  running: (pid) => Promise.resolve(pid === FAKE_PID || running.includes(pid)),
});

/** What a fake context runs programs by: none, and a checkpoint's git over the same. */
export const withoutProcesses = (
  running: Parameters<typeof noProcesses>[0],
): Pick<Context, "processes" | "asCommand" | "checkpoints" | "merges" | "checks" | "checksNow"> => {
  const processes = noProcesses(running);
  const { checkpoints, merges } = gitAsked(processes);
  return {
    processes,
    checks: checksStoodIn({}),
    checksNow: {
      look: () => Promise.resolve({ is: "no-record" }),
      branchNow: () => Promise.resolve(null),
    },
    asCommand: (_, run) => run(),
    checkpoints,
    merges,
  };
};
