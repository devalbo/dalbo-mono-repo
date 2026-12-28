import { scrubText } from "../../src/recording/scrub.ts";

/**
 * Output with each command's own `commandRan`, and its locks' `measured` (slice-033a), left out: its lines, with the lines indented under
 * them, and its count in a list. A row's id comes from its times, so no scenario can say it; the
 * rows are held by their own checks (slice-013a, Design 15; `commandsRecorded.test.ts`; LOCKS-09).
 */
export const withoutCommandsRan = (output: string): string => {
  const kept: string[] = [];
  let dropping = false;
  for (const line of output.split("\n")) {
    if (/^dalbo: (?:copied )?(?:commandRan|measured) /u.test(line)) {
      dropping = true;
    } else if (!(dropping && line.startsWith("  "))) {
      dropping = false;
      kept.push(line.replaceAll(/ \d+ (?:commandRan|measured),/gu, ""));
    }
  }
  return kept.join("\n");
};

/** A command a step ran, as far as it's gone: its words, and what's come back. */
export interface CommandRun {
  readonly line: string;
  /** How it exited, null when a signal ended it, or "still running", as when its step timed out. */
  code: number | null | "still running";
  stdout: string;
  stderr: string;
}

/** The commands run since `freshCommands`, in order: a feature's scenarios run one at a time. */
const commands: CommandRun[] = [];

/** Forgets the commands run before, as each scenario's step starts. */
export const freshCommands = (): void => {
  commands.length = 0;
};

/** The commands run since `freshCommands`. */
export const commandsRun = (): readonly CommandRun[] => [...commands];

/** Notes a command as it starts; the caller fills in what comes back. */
export const noteCommand = (
  bin: string,
  args: readonly string[],
  vars: Readonly<Record<string, string>>,
): CommandRun => {
  const words = [...Object.entries(vars).map(([name, value]) => `${name}=${value}`), bin, ...args];
  const run: CommandRun = {
    line: words.map((word) => (/^[^\s"']+$/u.test(word) ? word : JSON.stringify(word))).join(" "),
    code: "still running",
    stdout: "",
    stderr: "",
  };
  commands.push(run);
  return run;
};

/** Each run's command, by what the run gave back: a step holds that, and a failure shows the command. */
const commandOf = new WeakMap<object, CommandRun>();

/** Keeps `command` as what gave `run`, and gives `run`. */
export const ranBy = <R extends object>(run: R, command: CommandRun): R => {
  commandOf.set(run, command);
  return run;
};

/** The command that gave `run`, none for a run this never noted. */
export const commandsOf = (run: object): readonly CommandRun[] => {
  const command = commandOf.get(run);
  return command === undefined ? [] : [command];
};

/**
 * What a failed step shows of a command (slice-031a, item 219): as run, its exit, and all it
 * printed, each secret hidden as dalbo's own record of a command hides it.
 */
export const shownOf = ({ line, code, stdout, stderr }: CommandRun): string =>
  scrubText(
    [
      `ran: ${line}`,
      `exit: ${code ?? "none, ended by a signal"}`,
      ...(stdout === "" ? ["stdout: nothing"] : ["stdout:", stdout.replace(/\n$/u, "")]),
      ...(stderr === "" ? ["stderr: nothing"] : ["stderr:", stderr.replace(/\n$/u, "")]),
    ].join("\n"),
  );
