import { once } from "node:events";
import { setImmediate, setTimeout } from "node:timers/promises";
import { shownWords } from "dalbo-brands";
import type { DalboFacts, FactOf } from "dalbo-facts";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import type { Said, Told } from "./told.ts";
import { sliceCalled, stateOf, type StepWord } from "#tests/helpers/owed/words.ts";

/** What a dalbo does when a scenario says so, each write by a command's own call (slice-062d). */

/** Between two writes of one that keeps writing. */
const RESTS_MS = 5;
const NO_WHY = shownWords("");
type Fact = FactOf<DalboFacts>;
export type SomeFacts = readonly [Fact, ...(readonly Fact[])];

/** These facts in one write, as a command makes it: read, then the lock, then written. */
export const written = async (
  store: Opened,
  facts: SomeFacts,
): Promise<Awaited<ReturnType<Opened["write"]>>> => {
  const { written: came } = await store.readThenWrite({
    begins: "now",
    first: () => Promise.resolve(null),
    kinds: ["sliceAdded"],
    before: () => Promise.resolve({ is: "hold", found: null }),
    decide: () => Promise.resolve({ facts, answer: null }),
  });
  if (came === null) throw new Error("there were facts to write, and nothing was written");
  return came;
};

/** Whether each slice has its state written with it. */
export type Beside = "nothing" | "states";
/** Each slice, and its state after it where that's asked for. */
export const factsOf = (slices: readonly StepWord[], beside: Beside): SomeFacts => {
  const [first, ...rest] = slices.flatMap((name): readonly Fact[] =>
    beside === "states" ? [sliceCalled(name), stateOf(name)] : [sliceCalled(name)],
  );
  if (first === undefined) throw new Error("no slice was named");
  return [first, ...rest];
};

/** One slice named by how many there are already, counted and written by one call. */
const numberedNext = async (store: Opened): Promise<void> => {
  await store.readThenWrite({
    begins: "now",
    first: () => Promise.resolve(null),
    kinds: ["sliceAdded"],
    before: () => Promise.resolve({ is: "hold", found: null }),
    decide: (rows) =>
      Promise.resolve({
        facts: [sliceCalled(String(rows.list("sliceAdded").length + 1))],
        answer: null,
      }),
  });
};

/** `again 1`, `again 2` and so on, till it's stopped. */
const forever = function* forever(
  stopped: Readonly<Pick<AbortSignal, "aborted">>,
): Generator<StepWord> {
  const been = new Set<null | StepWord>();
  while (!stopped.aborted) {
    const next = `again ${String(been.size + 1)}`;
    been.add(next);
    yield next;
  }
};

/** Has the store as a write has it, says so, and writes nothing till it's stopped. */
const holds = async (
  store: Opened,
  has: () => Promise<void>,
  stopped: AbortSignal,
): Promise<void> => {
  await store.readThenWrite({
    begins: "now",
    first: () => Promise.resolve(null),
    kinds: ["sliceAdded"],
    before: () => Promise.resolve({ is: "hold", found: null }),
    decide: async () => {
      await has();
      if (!stopped.aborted) await once(stopped, "abort");
      return { facts: null, answer: null };
    },
  });
};

/** Does what it's told over the store `opens` gives, asked for at the first thing it's told, saying each thing begun before it's tried, and then how it ended. */
export const doingOver = (
  opens: () => Promise<Opened>,
  say: (said: Said) => Promise<void>,
): ((told: Told) => Promise<void>) => {
  const stopped = new AbortController();
  const does = async ({ does: what, of }: Told): Promise<void> => {
    if (what === "stop") {
      stopped.abort();
      return;
    }
    const store = await opens();
    switch (what) {
      case "write":
        await written(store, factsOf(of, "nothing"));
        return;
      case "write-with-states":
        await written(store, factsOf(of, "states"));
        return;
      case "write-on":
        for (const each of forever(stopped.signal)) {
          await written(store, factsOf([each], "states"));
          await say({ is: "wrote", does: what, why: NO_WHY });
          // Whoever else is in this process has a turn, and so has a word from another.
          await setImmediate();
        }
        return;
      case "write-pairs":
        for (const each of forever(stopped.signal)) {
          await written(store, factsOf([`${each} a`, `${each} b`], "nothing"));
          await say({ is: "wrote", does: what, why: NO_WHY });
          // Not without a rest: a copy of Evolu's waits for it to be still.
          await setTimeout(RESTS_MS);
        }
        return;
      case "write-and-fail":
        await store.exclusive(async () => {
          await store.write(factsOf(of, "nothing"));
          throw new Error("it failed once it had written");
        });
        return;
      case "rewrite":
        // What opened the store did it: only a dalbo started for that is told so.
        return;
      case "hold":
        await holds(store, () => say({ is: "holding", does: what, why: NO_WHY }), stopped.signal);
        return;
      case "number":
        for (const next of Array.from({ length: Number(of[0]) }, () => numberedNext)) {
          await next(store);
        }
    }
  };
  return async (told) => {
    const saying = { does: told.does, why: NO_WHY };
    await say({ ...saying, is: "begun" });
    try {
      await does(told);
    } catch (error) {
      const why = shownWords(String(error));
      await say({ ...saying, is: "refused", why });
      return;
    }
    await say({ ...saying, is: "ended" });
  };
};
