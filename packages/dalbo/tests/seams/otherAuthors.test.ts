import { describe, expect, it } from "vitest";
import { everyEvoluStore } from "../../src/facts/evoluReader.ts";
import { type DalboFacts, FACTS } from "../../src/facts/schema.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import type { DisposableStore } from "../../src/facts/store.ts";
import type { OtherAuthors } from "../../src/facts/evolu/given.ts";
import { memoryStore } from "../helpers/memoryStore.ts";
import { sliceAddedFact } from "../helpers/sliceFacts.ts";
import { AUTHOR } from "./looks/partsInMemory.ts";

/**
 * slice-033's `OtherAuthors` (its contract, cases 5 and 15): who's there looked for at each list, each
 * opened once, one that failed to open tried again. That `now()` leaves the runner out is the port's
 * to do, on the real folder (C15), so it isn't asked of this fake.
 */

const OTHER = agentSchema.parse("agent-b");

/** An author's store in memory, holding one slice of theirs; `closed` told as it's closed. */
const storeOf = async (
  author: Agent,
  sliceId: string,
  closed: () => void = () => {},
): Promise<DisposableStore<DalboFacts>> => {
  const store = memoryStore(FACTS, new Map(), author);
  await store.write([sliceAddedFact({ sliceId })]);
  return {
    ...store,
    [Symbol.asyncDispose]: () => {
      closed();
      return Promise.resolve();
    },
  };
};

/** The others, as told: `there` changed by the test, each open counted and each close. */
const othersIn = (opening: () => Promise<void> = () => Promise.resolve()) => {
  const seen: { there: readonly Agent[]; opened: number; closed: number } = {
    there: [],
    opened: 0,
    closed: 0,
  };
  const others: OtherAuthors = {
    now: () => Promise.resolve(seen.there),
    opened: async (author) => {
      seen.opened += 1;
      await opening();
      return storeOf(author, "slice-002", () => {
        seen.closed += 1;
      });
    },
  };
  return { seen, others };
};

const slicesOf = async (store: DisposableStore<DalboFacts>): Promise<readonly string[]> =>
  (await store.list("sliceAdded")).map(({ sliceId }) => sliceId).toSorted();

describe("the other authors, looked for at each list", () => {
  it("O1: one there only at the second list is opened then, and its rows given (case 5)", async () => {
    const { seen, others } = othersIn();
    const store = everyEvoluStore(await storeOf(AUTHOR, "slice-001"), others);
    expect(await slicesOf(store)).toEqual(["slice-001"]);
    seen.there = [OTHER];
    expect(await slicesOf(store)).toEqual(["slice-001", "slice-002"]);
    expect(await slicesOf(store)).toEqual(["slice-001", "slice-002"]);
    await store[Symbol.asyncDispose]();
    expect(seen).toMatchObject({ opened: 1, closed: 1 });
  });

  it("O2: two lists at once that both find it open it once, and close it once (case 15)", async () => {
    const { promise: waiting, resolve: open } = Promise.withResolvers<null>();
    const { seen, others } = othersIn(async () => {
      await waiting;
    });
    seen.there = [OTHER];
    const store = everyEvoluStore(await storeOf(AUTHOR, "slice-001"), others);
    const both = Promise.all([slicesOf(store), slicesOf(store)]);
    open(null);
    const whole = ["slice-001", "slice-002"];
    expect(await both).toEqual([whole, whole]);
    await store[Symbol.asyncDispose]();
    expect(seen).toMatchObject({ opened: 1, closed: 1 });
  });

  it("O3: one that fails to open is said, and tried again by the next list (case 15)", async () => {
    const failure = new Error("not yet");
    let failing = true;
    const { seen, others } = othersIn(() =>
      failing ? Promise.reject(failure) : Promise.resolve(),
    );
    seen.there = [OTHER];
    const store = everyEvoluStore(await storeOf(AUTHOR, "slice-001"), others);
    await expect(slicesOf(store)).rejects.toBe(failure);
    failing = false;
    expect(await slicesOf(store)).toEqual(["slice-001", "slice-002"]);
    await store[Symbol.asyncDispose]();
    expect(seen).toMatchObject({ opened: 2, closed: 1 });
  });
});
