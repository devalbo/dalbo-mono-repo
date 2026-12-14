import type { Declared } from "../recording/recorded.ts";
import { cliWordSchema, type CliWord, type Handler, running } from "./args.ts";
import { FACTS_COPY, FACTS_EXPORT, FACTS_GROUP, FACTS_IMPORT, FACTS_MIGRATE } from "./factsCli.ts";
import { INIT } from "./initCli.ts";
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
];

/**
 * Each command's handler, by the word that names it: a command of one word runs its own parser; a
 * group (`slice`, `facts`) reads the next word through Optique, as before, so its words are the same.
 */
export const HANDLERS: ReadonlyMap<CliWord, Handler> = new Map(
  Object.entries({
    slice: running(SLICE_GROUP, USAGE),
    facts: running(FACTS_GROUP, USAGE),
    slices: running(SLICES.parser, USAGE),
    init: running(INIT.parser, USAGE),
    relay: running(RELAY.parser, USAGE),
  }).map(([word, handler]) => [cliWordSchema.parse(word), handler]),
);
