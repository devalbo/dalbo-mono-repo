import type { Usage } from "#src/cli/words.ts";
import { map, type Parser } from "@optique/core";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandContext } from "#src/workspace/configPorts.ts";
import type { FilePath, CommandName } from "dalbo-facts";
import { type Call, refuse } from "#src/cli/args.ts";
import { checkMarked, knownCommand } from "./marks.ts";
import { type Refuse, runRecorded } from "./run.ts";
import type { Why } from "./why.ts";

/** What a command does with its options read: gives the exit code. */
/** A command's body: what it was asked, where, and the usage, which a refusal of its own may print. */
export type Body<T> = (
  ctx: CommandContext,
  asked: T,
  cwd: FilePath,
  usage: Usage,
) => Promise<ReturnType<Refuse>>;

/** A command with its options read, ready to run: what the wrapper runs, given the words it was called with. */
export type Bound = (ctx: Context, cwd: FilePath, call: Call) => Promise<ReturnType<Refuse>>;

/**
 * A command as dalbo declares it, once (slice-013a, Design 1): its name as the catalog has it
 * (`slice add`), and the parser of its options, which gives it bound to what was asked.
 */
export interface Declared {
  readonly name: CommandName;
  /** Its options as it reads them, the four of `WHY` among them, for what's kept of a run. */
  readonly options: Parser;
  readonly parser: Parser<"sync", Bound>;
}

/**
 * A command declared through the wrapper (slice-013a, Design 1): its name, its options merged with
 * every command's four (`merge(own, WHY)`; a command without them doesn't compile), its body.
 * Nobody writes the recording again for a new command; declaring it is enough.
 */
export const recorded = <T extends Why>(
  name: CommandName,
  options: Parser<"sync", T>,
  body: Body<T>,
): Declared => {
  checkMarked(name, options);
  knownCommand(name, options);
  return {
    name,
    options,
    parser: map(
      options,
      (asked): Bound =>
        (ctx, cwd, { words, usage }) =>
          runRecorded(
            ctx,
            cwd,
            {
              name,
              options,
              read: true,
              words,
              usage,
              why: asked,
              program: "dalbo",
              inRun: ctx.inRun ?? null,
            },
            asked,
            body,
            refuse,
          ),
    ),
  };
};
