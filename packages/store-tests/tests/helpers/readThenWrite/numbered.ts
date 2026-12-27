import type { Counts } from "#tests/helpers/readThenWrite/told.ts";
import { countOf } from "#tests/helpers/readThenWrite/told.ts";
import {
  type DalboFacts,
  type FactStore,
  type ShortHolds,
  sliceNameSchema,
  type Written,
} from "dalbo-facts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";

/** Commands as small as they can be, for two to meet over (slice-033c): each reads the slices, and adds one by what it read. */

export type Opened = Readonly<FactStore<DalboFacts> & ShortHolds<DalboFacts>>;
export type SliceName = ReturnType<typeof sliceNameSchema.parse>;

/** When a command's reading begins. */
export type Begins = Parameters<Opened["readOnly"]>[0]["begins"];
/** Each there is: begun `after-the-write-under-way`, it has the lock only to wait, so another can write as it reads (Design 7). */
export const BEGINNINGS: readonly Begins[] = ["now", "after-the-write-under-way"];

/** When it begins, and what happens as a command runs: once it has read and hasn't asked for the lock, and while it has it. */
export interface Meets {
  readonly begins: Begins;
  readonly beforeTheLock: () => Promise<void>;
  readonly underTheLock: () => Promise<void>;
}
const nothing = (): Promise<void> => Promise.resolve();
/** Nobody met. */
export const ALONE: Meets = { begins: "now", beforeTheLock: nothing, underTheLock: nothing };

/** The name of the slice that's added when there are this many already, so two that took one number have one name. */
export const numbered = (already: Counts): SliceName =>
  sliceNameSchema.parse(`number ${String(already + 1)}`);

/** How many slices a command had read before the lock, and how many it decided by. */
export interface Read {
  readonly before: Counts;
  readonly decidedBy: Counts;
}

/** What came of adding one. */
export interface Added {
  readonly answer: Read;
  readonly written: Written | null;
}

/** Adds the slice with the next number, as `sliks tx` takes a message's. */
export const addNumbered = (store: Opened, meets: Meets): Promise<Added> =>
  store.readThenWrite({
    begins: meets.begins,
    first: () => Promise.resolve(null),
    kinds: ["sliceAdded"],
    before: async (rows) => {
      await meets.beforeTheLock();
      return { is: "hold", found: countOf(rows.list("sliceAdded")) };
    },
    decide: async (...given) => {
      const { 0: rows, 3: before } = given;
      await meets.underTheLock();
      const decidedBy = countOf(rows.list("sliceAdded"));
      const answer: Read = { before, decidedBy };
      return { facts: [sliceAddedFact({ sliceName: numbered(decidedBy) })], answer };
    },
  });

/** A slice and its state in one write, the state's note the slice's name: a reader has both or neither. */
export const addStarted = async (store: Opened): Promise<void> => {
  await store.readThenWrite({
    begins: "now",
    first: () => Promise.resolve(null),
    kinds: ["sliceAdded"],
    before: () => Promise.resolve({ is: "hold", found: null }),
    decide: (rows) => {
      const sliceName = numbered(countOf(rows.list("sliceAdded")));
      return Promise.resolve({
        facts: [sliceAddedFact({ sliceName }), stateSetFact({ note: sliceName })],
        answer: null,
      });
    },
  });
};

/** The names there are, a number given twice there twice. */
export const namesIn = async (store: Opened): Promise<readonly SliceName[]> => {
  const slices = await store.list("sliceAdded");
  return slices.map(({ sliceName }) => sliceName).toSorted();
};
