import { map, type Parser } from "@optique/core";
import type { Context, FilePath } from "../adapters/ports.ts";
import type { CommandName } from "../facts/kinds/brands.ts";
import { checkMarked } from "./marks.ts";

/** What a command does with its options read: gives the exit code. */
export type Body<T> = (ctx: Context, asked: T, cwd: FilePath) => Promise<number>;

/** A command with its options read, ready to run: what the wrapper runs. */
export type Bound = (ctx: Context, cwd: FilePath) => Promise<number>;

/**
 * A command as dalbo declares it, once (slice-013a, Design 1): its name as the catalog has it
 * (`slice add`), and the parser of its options, which gives it bound to what was asked.
 */
export interface Declared {
  readonly name: CommandName;
  /** Its options as it reads them, for what's kept of a run (`resolvedToCommand`). */
  readonly options: Parser;
  readonly parser: Parser<"sync", Bound>;
}

/**
 * Runs a command's body, asked: the one place every command goes through, so what's kept of a run
 * (slice-013a, Design 2) is written here, whatever the body does. Nothing yet: part 3 writes it.
 */
const run = <T>(ctx: Context, cwd: FilePath, body: Body<T>, asked: T): Promise<number> =>
  body(ctx, asked, cwd);

/**
 * A command declared through the wrapper (slice-013a, Design 1): its name, its options, its body.
 * Nobody writes the recording again for a new command; declaring it is enough.
 */
export const recorded = <T>(
  name: CommandName,
  options: Parser<"sync", T>,
  body: Body<T>,
): Declared => {
  checkMarked(name, options);
  return {
    name,
    options,
    parser: map(
      options,
      (asked): Bound =>
        (ctx, cwd) =>
          run(ctx, cwd, body, asked),
    ),
  };
};
