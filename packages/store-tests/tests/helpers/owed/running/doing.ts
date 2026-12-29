import { once } from "node:events";
import { setImmediate, setTimeout } from "node:timers/promises";
import { shownWords } from "dalbo-brands";
import { type DalboFacts, durationMsSchema, type FactOf } from "dalbo-facts";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import type { Does, Said, Told } from "./told.ts";
import { sliceCalled, stateOf, type StepWord } from "#tests/helpers/owed/words.ts";

/** What a dalbo does when a scenario says so, each write by a command's own call (slice-062d). */

/** Between two writes of one that keeps writing. */
const RESTS = durationMsSchema.parse(5);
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

/** What a thing is done with. */
interface At {
  readonly store: Opened;
  readonly of: readonly StepWord[];
  readonly say: (is: Said["is"]) => Promise<void>;
  readonly isStopped: () => boolean;
  readonly stops: () => Promise<void>;
}

/** `again 1`, `again 2` and so on, till it's stopped. */
const forever = function* forever({ isStopped }: At): Generator<StepWord> {
  const been = new Set<null | StepWord>();
  while (!isStopped()) {
    const next = `again ${String(been.size + 1)}`;
    been.add(next);
    yield next;
  }
};

/** Has the store as a write has it, says so, and writes nothing till it's stopped. */
const holds = async ({ store, say, isStopped, stops }: At): Promise<void> => {
  await store.readThenWrite({
    begins: "now",
    first: () => Promise.resolve(null),
    kinds: ["sliceAdded"],
    before: () => Promise.resolve({ is: "hold", found: null }),
    decide: async () => {
      await say("holding");
      if (!isStopped()) await stops();
      return { facts: null, answer: null };
    },
  });
};

const DOING: Readonly<Record<Exclude<Does, "stop">, (at: At) => Promise<void>>> = {
  write: async ({ store, of }) => {
    await written(store, factsOf(of, "nothing"));
  },
  "write-with-states": async ({ store, of }) => {
    await written(store, factsOf(of, "states"));
  },
  "write-states": async ({ store, of }) => {
    const [first, ...rest] = of.map((name) => stateOf(name));
    if (first === undefined) throw new Error("no slice was named");
    await written(store, [first, ...rest]);
  },
  "write-on": async (at) => {
    for (const each of forever(at)) {
      await written(at.store, factsOf([each], "states"));
      await at.say("wrote");
      // Whoever else is in this process has a turn, and so has a word from another.
      await setImmediate();
    }
  },
  "write-pairs": async (at) => {
    for (const each of forever(at)) {
      await written(at.store, factsOf([`${each} a`, `${each} b`], "nothing"));
      await at.say("wrote");
      // Not without a rest: a copy of Evolu's waits for it to be still.
      await setTimeout(RESTS);
    }
  },
  "write-and-fail": async ({ store, of }) => {
    await store.exclusive(async () => {
      await store.write(factsOf(of, "nothing"));
      throw new Error("it failed once it had written");
    });
  },
  // What opened the store did it: only a dalbo started for that is told so.
  rewrite: () => Promise.resolve(),
  hold: holds,
  number: async ({ store, of }) => {
    for (const next of Array.from({ length: Number(of[0]) }, () => numberedNext)) {
      await next(store);
    }
  },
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
    await DOING[what]({
      store,
      of,
      say: (is) => say({ is, does: what, why: NO_WHY }),
      isStopped: () => stopped.signal.aborted,
      stops: async () => {
        await once(stopped.signal, "abort");
      },
    });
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
