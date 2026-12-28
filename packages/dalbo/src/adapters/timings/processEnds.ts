import type { TroublePorts } from "#src/recording/trouble/watch/troublePorts.ts";

/** What's told as this process ends with a command not done, on Node (slice-033d, Design 3): the innermost command alone, a line of `dalbo cmd` and not the `cmd` round it. */

type Drained = Parameters<TroublePorts["drained"]>[0];
type Crashed = Parameters<TroublePorts["crashed"]>[0];

const DRAINED = new Set<Drained>();
const CRASHED = new Set<Crashed>();

/** `told` put among `all`; gives what takes it out. */
const among = <T>(all: Set<T>, told: T): (() => void) => {
  all.add(told);
  return () => {
    all.delete(told);
  };
};

/** Node has nothing left to wait for: told once, since what's done of it makes Node look again. */
const draining = (): void => {
  const told = [...DRAINED].at(-1);
  DRAINED.clear();
  told?.();
};

export const drained: TroublePorts["drained"] = (told) => {
  if (!process.listeners("beforeExit").includes(draining)) process.on("beforeExit", draining);
  return among(DRAINED, told);
};

export const crashed: TroublePorts["crashed"] = (told) => among(CRASHED, told);

/** Each thrown so that's being told of. */
const TELLING = new Set<Promise<void>>();

/**
 * Something was thrown outside any call: the command that was running tells of it, before the process is ended. A second one, as from Evolu's worker, waits
 * for the first's report too, or it would end the process with that half written.
 */
export const crashing = async (error: Error): Promise<void> => {
  const telling = [...CRASHED].at(-1)?.(error) ?? Promise.resolve();
  TELLING.add(telling);
  await Promise.all(TELLING);
  TELLING.delete(telling);
};
