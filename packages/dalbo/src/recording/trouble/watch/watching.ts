import { type CommandName, commandNameSchema, type FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { bodyError } from "#src/facts/parity/bodyError.ts";
import { problemSaid } from "#src/recording/trouble/problems.ts";
import type { Trouble } from "#src/recording/trouble/trouble.contract.ts";
import type { AsItEnds } from "./telling.ts";
import type { StoreFault, TroublePorts } from "./troublePorts.ts";
import { unknownError } from "./unknownError.ts";
import { watchOf } from "./watch.ts";

/**
 * A command watched as it runs (slice-033d, Design): with something wrong it leaves a report and says so on one line; one that's well leaves nothing. It
 * changes nothing the command does, prints or ends with.
 */

/** Words that named no command, as its lock's note says them. */
const DALBO = commandNameSchema.parse("dalbo");

const nothing = (): void => {
  // a report that can't be made changes nothing a command does
};

/** What's thrown is told once, by the innermost command it goes through: a line of `dalbo cmd`, not the `cmd` too. */
const TOLD = new WeakSet<Error>();

const thrownOnce = (error: Error): readonly Trouble[] => {
  if (TOLD.has(error)) return [];
  TOLD.add(error);
  return [unknownError(error)];
};

/** Which run: where, and its command, null for words that named none. */
interface Running {
  readonly cwd: FilePath;
  readonly name: CommandName | null;
}

/** Its end told, should the process end before it does; gives what stops that. */
const withItsProcess = (
  { drained, crashed }: TroublePorts,
  ends: (how: AsItEnds) => Promise<void>,
): (() => void) => {
  const stops = [
    drained(() => {
      void ends({ ended: false, more: [{ is: "nothing-left-to-wait-for" }] });
    }),
    crashed((error) => ends({ ended: false, more: thrownOnce(error) })),
  ];
  return () => {
    for (const stop of stops) stop();
  };
};

/** `run`, watched where there's something to watch by; what it gives or throws is passed on as it is. */
export const watching = async <R>(
  ctx: Context,
  { cwd, name }: Running,
  run: (ctx: Context) => Promise<R>,
): Promise<R> => {
  const { trouble: ports } = ctx;
  if (ports === undefined) return run(ctx);
  const seen: Trouble[] = [];
  const watch = watchOf({ ctx, ports, cwd, command: name ?? DALBO });
  const ends = (how: AsItEnds): Promise<void> =>
    watch({ ...how, more: [...seen, ...how.more] }).catch(nothing);
  const stop = withItsProcess(ports, ends);
  const storeFault: StoreFault = (fault) => {
    seen.push({ is: "store-fault", ...fault, message: problemSaid(fault.problem) });
  };
  try {
    return await run({ ...ctx, storeFault });
  } catch (error) {
    const thrown = bodyError(error);
    seen.push(...thrownOnce(thrown instanceof Error ? thrown : new Error("not an error")));
    throw error;
  } finally {
    stop();
    await ends({ ended: true, more: [] });
  }
};
