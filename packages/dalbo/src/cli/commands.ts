import { shownWords } from "dalbo-brands";
import { commandNameSchema } from "../facts/kinds/brands.ts";
import { type Declared, recorded } from "../recording/recorded.ts";
import { WHY } from "../recording/why.ts";
import { type Handler, PASSED, running } from "./args.ts";
import { cliWordSchema, type CliWord } from "./words.ts";
import { FACTS_COPY, FACTS_EXPORT, FACTS_GROUP, FACTS_IMPORT, FACTS_MIGRATE } from "./factsCli.ts";
import { INIT } from "./initCli.ts";
import { USAGE_COMMAND } from "./usageCli.ts";
import {
  RELAY,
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
    help: running(HELP.parser, USAGE, namesOf([HELP])),
  }).map(([word, handler]) => [cliWordSchema.parse(word), handler]),
);
