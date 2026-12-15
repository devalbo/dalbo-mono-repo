import { shownWords } from "dalbo-brands";
import type { Context, FilePath } from "../adapters/ports.ts";
import { nodeFits } from "../commands/nodeVersion.ts";
import { commandNameSchema } from "../facts/kinds/brands.ts";
import { type Declared, recorded } from "../recording/recorded.ts";
import { WHY } from "../recording/why.ts";
import { type Handler, PASSED, refuse, running, UNABLE, unread } from "./args.ts";
import { cliWordSchema, type CliWord } from "./words.ts";
import { FACTS_COPY, FACTS_EXPORT, FACTS_GROUP, FACTS_IMPORT, FACTS_MIGRATE } from "./factsCli.ts";
import { INIT } from "./initCli.ts";
import { RELAY } from "./relayCli.ts";
import { cmdOf, USAGE_COMMAND } from "./runsCli.ts";
import {
  SLICE_ADD,
  SLICE_ASSIGN,
  SLICE_GROUP,
  SLICE_SET,
  SLICE_START,
  SLICES,
  USAGE,
} from "./sliceCli.ts";

/** `dalbo help`: the usage, kept as any command is (slice-013a, Design 1: reads too). */
export const HELP = recorded(commandNameSchema.parse("help"), WHY, (ctx) => {
  ctx.print(shownWords(USAGE));
  return Promise.resolve(PASSED);
});

/** `dalbo cmd`: its dalbo lines run as dalbo runs any command, through `runCli` below. */
export const CMD = cmdOf((ctx, words, cwd) => runCli(ctx, words, cwd));

/**
 * Every command dalbo has, declared once each through `recorded` (slice-013a, chosen 2): `runCli`
 * runs only these, and the test over every command reads the same list.
 */
export const COMMANDS: readonly Declared[] = [
  SLICE_ADD,
  SLICE_ASSIGN,
  SLICE_SET,
  SLICE_START,
  SLICES,
  FACTS_COPY,
  FACTS_MIGRATE,
  FACTS_EXPORT,
  FACTS_IMPORT,
  INIT,
  RELAY,
  USAGE_COMMAND,
  CMD,
  HELP,
];

const namesOf = (declared: readonly Declared[]) => declared.map(({ name }) => name);

/**
 * Each command's handler, by the word that names it: a command of one word runs its own parser; a
 * group (`slice`, `facts`) reads the next word through Optique, as before, so its words are the same.
 */
export const HANDLERS: ReadonlyMap<CliWord, Handler> = new Map(
  Object.entries({
    slice: running(SLICE_GROUP, USAGE, namesOf([SLICE_ADD, SLICE_ASSIGN, SLICE_SET, SLICE_START])),
    facts: running(
      FACTS_GROUP,
      USAGE,
      namesOf([FACTS_COPY, FACTS_MIGRATE, FACTS_EXPORT, FACTS_IMPORT]),
    ),
    slices: running(SLICES.parser, USAGE, namesOf([SLICES])),
    init: running(INIT.parser, USAGE, namesOf([INIT])),
    relay: running(RELAY.parser, USAGE, namesOf([RELAY])),
    usage: running(USAGE_COMMAND.parser, USAGE, namesOf([USAGE_COMMAND])),
    cmd: running(CMD.parser, USAGE, namesOf([CMD])),
    help: running(HELP.parser, USAGE, namesOf([HELP])),
  }).map(([word, handler]) => [cliWordSchema.parse(word), handler]),
);

/**
 * dalbo's command line, for slice-001: the slice commands, the relay and `help`. A command that
 * isn't here prints the usage and exits 2; `help` prints it and exits 0. A command runs only on a
 * Node the repo's `.nvmrc` allows (slice-002a1's plan, Design 6).
 */
export const runCli = async (
  ctx: Context,
  args: readonly CliWord[],
  cwd: FilePath,
): Promise<number> => {
  const [name] = args;
  const handler = name === undefined ? undefined : HANDLERS.get(name);
  if (handler === undefined) {
    // Words that name no command: the usage, kept as a run with no command's name (chosen 6).
    return unread(ctx, cwd, { words: args, usage: USAGE }, (inner) => {
      inner.print(shownWords(USAGE));
      return UNABLE;
    });
  }
  if (name === "help") {
    return handler(ctx, args, cwd);
  }
  const fits = await nodeFits(ctx, cwd);
  return fits.success ? handler(ctx, args, cwd) : refuse(ctx, fits.error);
};
