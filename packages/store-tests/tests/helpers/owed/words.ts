import type { shownWords } from "dalbo-brands";
import {
  type Agent,
  agentSchema,
  type DalboFacts,
  type FactOf,
  type HeldStore,
  type SliceId,
  sliceIdSchema,
  timestampSchema,
} from "dalbo-facts";
import {
  HOLDS,
  type RealStore,
  type SharedStore,
  sliceAddedFact,
  stateSetFact,
} from "dalbo-facts/shared-test";

/** What the scenarios of what every store owes call things, and what each is (slice-062d). */

/** A word of a step, as it's written. */
export type StepWord = Parameters<typeof shownWords>[0];

/** "I", and "another dalbo". */
export const ME: Agent = agentSchema.parse("cl-vk7");
export const ANOTHER: Agent = agentSchema.parse("cl-rv1");

const KINDS: ReadonlyMap<StepWord, SharedStore> = new Map<StepWord, SharedStore>([
  ["memory", "memory"],
  ["sqlite", "sqlite"],
  ["evolu", "evolu"],
  ["json", "jsonl-fs"],
  ["sqlite and evolu", "sqlite and evolu"],
  ["sqlite and json", "sqlite and jsonl-fs"],
  ["evolu and json", "evolu and jsonl-fs"],
  ["all three", "all three"],
]);
export const kindOf = (store: StepWord): SharedStore => {
  const kind = KINDS.get(store);
  if (kind === undefined) throw new Error(`no store is called ${store}`);
  return kind;
};

/** One by itself that's on disk, by its name in a step. */
export const heldCalled = (store: StepWord): HeldStore => {
  const [only, ...more] = holdsOf(store);
  if (only === undefined || more.length > 0) throw new Error(`${store} isn't one store`);
  return only;
};
/** The stores on disk that one is made of, by its name in a step. */
export const holdsOf = (store: StepWord): readonly HeldStore[] => HOLDS[realCalled(store)];
export const realCalled = (store: StepWord): RealStore => {
  const kind = kindOf(store);
  if (kind === "memory") throw new Error("one in memory has no files");
  return kind;
};

/** Every word in quotes: `the slices "one" and "two"`. */
export const quoted = (words: StepWord): readonly StepWord[] =>
  [...words.matchAll(/(?<=")[^" ]+(?=")/gu)].map(([one]) => one);

/** The slices the scenarios speak of, by what they're called; one with a number for its name is slice-001's. */
const IDS: ReadonlyMap<StepWord, SliceId> = new Map(
  ["one", "two", "three", "four"].map((name, at) => [
    name,
    sliceIdSchema.parse(`slice-00${String(at + 1)}`),
  ]),
);
/** When every made-up fact is from, but one brought from elsewhere. */
export const AT = timestampSchema.parse("2026-12-29T10:00:00.000Z");

export type Slice = FactOf<DalboFacts, "sliceAdded">;
type State = FactOf<DalboFacts, "sliceStateSet">;
export const sliceCalled = (name: StepWord): Slice =>
  sliceAddedFact({ sliceId: IDS.get(name) ?? "slice-001", sliceName: name, atTime: AT });
/** One with a number for its name is slice-002's, where its slice is slice-001's: the JSON store has a log for each, so a write of both can be half there. */
export const stateOf = (name: StepWord): State =>
  stateSetFact({ sliceId: IDS.get(name) ?? "slice-002", note: name, atTime: AT });
