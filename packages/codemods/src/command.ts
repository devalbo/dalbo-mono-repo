import type { Project } from "ts-morph";
import { z } from "zod";
import { runCodemod } from "./codemod.ts";
import type { Codemod, Saving } from "./codemod.ts";
import { CODEMODS } from "./codemods/all.ts";

/**
 * `pnpm --dir tooling/codemods codemod <name> [--write] [--name value]...` (slice-202): runs one
 * codemod over the workspace and lists the files it changed. A dry run unless `--write` is given,
 * anywhere among the arguments (slice-342), so a codemod is seen before it's kept; `--help`,
 * anywhere, says the usage and runs nothing.
 */

const WRITE_FLAG = "--write";
const HELP_FLAG = "--help";

/**
 * What the command needs from outside: the workspace, the folder it was run from (its paths are
 * read from there), where its lines and a refusal go, and the formatter, run over the files a
 * `--write` changed (slice-331a3b; clanker-2c's slice-331c1: export lists left without their
 * trailing comma).
 */
interface CommandIo {
  readonly project: () => Project;
  readonly workingFolder: string;
  readonly say: (line: string) => void;
  readonly refuse: (line: string) => void;
  readonly format: (paths: ReturnType<typeof runCodemod>) => void;
}

/** The command's usage: its form, and every codemod with its summary. */
const usage = (): string =>
  [
    `usage: codemod <name> [${WRITE_FLAG}] [--name value]... (${WRITE_FLAG} and ${HELP_FLAG} anywhere)`,
    ...CODEMODS.map(({ name, summary }) => `  ${name}: ${summary}`),
  ].join("\n");

/** The codemod `name` names, or a throw naming every codemod there is. */
const codemodNamed = (name: string | undefined): Codemod => {
  const codemod = CODEMODS.find((each) => each.name === name);
  if (codemod === undefined) {
    throw new Error(`no codemod named ${String(name)}\n${usage()}`);
  }
  return codemod;
};

/** Says the files `codemod` changed, or would on a dry run. */
const saidChanged = (
  io: CommandIo,
  codemod: Codemod,
  saving: Saving,
  changed: ReturnType<typeof runCodemod>,
): void => {
  const verb = saving === "write" ? "changed" : "would change";
  io.say(`${codemod.name} ${verb} ${String(changed.length)} files`);
  for (const file of changed) {
    io.say(`  ${file}`);
  }
};

/**
 * Runs the codemod `argv` names over `io`'s workspace, saying each file it changed, and formats
 * them once it saved them; or says the usage, with `--help`.
 */
const runCommand = (argv: readonly string[], io: CommandIo): void => {
  if (argv.includes(HELP_FLAG)) {
    io.say(usage());
    return;
  }
  const saving: Saving = argv.includes(WRITE_FLAG) ? "write" : "dry-run";
  const [name, ...args] = argv.filter((arg) => arg !== WRITE_FLAG);
  const codemod = codemodNamed(name);
  const changed = runCodemod(io.project(), codemod, {
    argv: args,
    saving,
    workingFolder: io.workingFolder,
    note: io.say,
  });
  saidChanged(io, codemod, saving, changed);
  if (saving === "write" && changed.length > 0) {
    io.format(changed);
  }
};

/** A refusal: every codemod's, ts-morph's and zod's is an Error; anything else is thrown on. */
const refusalSchema = z.instanceof(Error);

/**
 * The command's exit code: 0 once it ran, 1 when it refused, the refusal said as its own message,
 * with no stack trace (slice-208).
 */
const commandExitCode = (argv: readonly string[], io: CommandIo): number => {
  try {
    runCommand(argv, io);
    return 0;
  } catch (error) {
    io.refuse(refusalSchema.parse(error).message);
    return 1;
  }
};

export type { CommandIo };
export { commandExitCode, runCommand };
