import { sliceIdSchema } from "dalbo-facts";
import { landingOf } from "#src/facts/landing/landing.ts";
import type { KeptOfSlice, LandingFound, OnSlice } from "#src/facts/landing/landing.contract.ts";
import { keptIn, PARENT, PARENT_BRANCH, STARTED } from "./asked.ts";
import type { BranchAt } from "dalbo-version-control";

/** Every way through the landing rule: each state, each thing git can have, and the slice it's on landed or not. */

const STATES: readonly KeptOfSlice["state"][] = [
  "planned",
  "building",
  "landed-on-parent",
  "landed-on-main",
  "dropped",
];
const WORKS: readonly (BranchAt | null)[] = [
  null,
  "gone",
  "nothing-yet",
  "own-work",
  "on-main",
  "on-started-on",
];
const ONS: readonly OnSlice[] = [
  { slice: PARENT, landing: { is: "landed-on-main", whole: "all-there" } },
  { slice: PARENT, landing: { is: "being-built", branch: PARENT_BRANCH } },
];

export const everyWay = (): readonly LandingFound[] => [
  landingOf(
    {
      slice: sliceIdSchema.parse(`${PARENT}.verification`),
      state: "building",
      started: STARTED,
    },
    "own-work",
    { slice: PARENT, landing: null },
  ),
  ...STATES.flatMap((state) =>
    WORKS.flatMap((at) => ONS.map((on) => landingOf(keptIn(state, at), at, on))),
  ),
];
