import { setImmediate } from "node:timers/promises";

/** One body at a time, in the order asked, as a lock gives it; how many were asked. */
export interface Gate {
  readonly run: <R>(body: () => Promise<R>) => Promise<R>;
  readonly asked: () => number;
}

export const gate = (): Gate => {
  let last: Promise<unknown> = Promise.resolve();
  let asked = 0;
  return {
    run: (body) => {
      asked += 1;
      const turn = last.then(body);
      last = turn.catch(() => null);
      return turn;
    },
    asked: () => asked,
  };
};

/** `turns` turns of Node's loop gone by: everything ready to go on has gone on, and no clock is read. */
export const turnsGone = async (turns: number): Promise<void> => {
  for (let each = 0; each < turns; each += 1) await setImmediate();
};

/** `work`'s result, or a failure once `turns` turns go by without it: a wait that would never end. */
export const endsWithin = async <R>(turns: number, work: Promise<R>): Promise<R> => {
  const ended = work.then(
    () => true,
    () => true,
  );
  const inTime = await Promise.race([ended, turnsGone(turns).then(() => false)]);
  if (!inTime) throw new Error(`still waiting after ${String(turns)} turns: it waits on itself`);
  return work;
};
