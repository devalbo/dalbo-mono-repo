import type { DalboFacts, FactOf, FactType } from "dalbo-facts";
import { ownerSetFact, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import {
  landingBetween,
  partsInMemory,
  type PartsInMemory,
  type PartsOptions,
} from "#tests/helpers/across/partsInMemory.ts";

/** The stores of parity's tests here, a row landing between two stores' lists every time, never by chance. */

type Kind = "sliceAdded" | "sliceStateSet" | "sliceOwnerSet";
const KINDS: readonly Kind[] = ["sliceAdded", "sliceStateSet", "sliceOwnerSet"];
type Over = "pair" | "trio";
const OVERS: readonly Over[] = ["pair", "trio"];
const FACT: Readonly<Record<Kind, FactOf<DalboFacts>>> = {
  sliceAdded: sliceAddedFact({}),
  sliceStateSet: stateSetFact({}),
  sliceOwnerSet: ownerSetFact({}),
};
const factOf = (type: FactType<DalboFacts>): FactOf<DalboFacts> => {
  const kind = KINDS.find((each) => each === type);
  if (kind === undefined) throw new Error(`no ${type} here`);
  return FACT[kind];
};
/** Turns enough for any list here to end; one that needs more is waiting on itself. */
const TURNS = 2000;

interface Passing {
  readonly not?: readonly Kind[];
  readonly landed?: () => Promise<void>;
}
/** The stores, each kind's row landing between its first two stores' lists, but for `not`. */
const passingWith = (over: Over, { not, landed }: Passing): PartsInMemory => {
  const pause: PartsOptions["pause"] = landingBetween(
    async (type) => {
      if (not?.some((each) => each === type) !== true) await stores.land(factOf(type));
    },
    landed ?? (() => Promise.resolve()),
  );
  const stores = partsInMemory(over, { pause });
  return stores;
};

const passing = (over: Over): PartsInMemory => passingWith(over, {});

export { FACT, KINDS, type Over, OVERS, passing, passingWith, TURNS };
