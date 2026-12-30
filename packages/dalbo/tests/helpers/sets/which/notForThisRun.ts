import { type ShownWords, shownWords } from "dalbo-brands";
import { type NotForThisRun, testRunOf } from "dalbo-vitest-preset";
import type { StoreSet } from "#tests/helpers/sets/sets.contract.ts";
import { setsFor, storeSetupOf } from "./setsFor.ts";

/**
 * Which scenarios and stress cases aren't for a run, by what's written beside them (slice-040b, Designs 4 and 6): asked by the preset at a run's end,
 * apart from the steps, which ask for themselves, so a step that leaves out another is found.
 */

const STORE_SETUP = shownWords("store-setup");

/** Each set's project, named for the stores it runs on. */
export const SCENARIO_PROJECTS: Readonly<Record<StoreSet, ShownWords>> = {
  sqlite: shownWords("scenarios-on-sqlite-store"),
  evolu: shownWords("scenarios-on-evolu-store"),
  "jsonl-fs": shownWords("scenarios-on-jsonl-fs-store"),
  "all-together": shownWords("scenarios-on-paired-stores"),
};
const SETS = new Map(
  Object.entries(SCENARIO_PROJECTS).map(([set, project]) => [String(project), set]),
);

/** By `setsFor`, which its own test holds to the contract's table. */
export const scenarioNotForThisRun: NotForThisRun = ({ project, tags }) => {
  const set = SETS.get(project);
  if (set === undefined) throw new Error(`${project} is no project of the scenarios'`);
  const sets = [...setsFor(storeSetupOf(tags), testRunOf())];
  return sets.some((one) => one === set) ? null : STORE_SETUP;
};

const WITH_EVOLU = new Set(
  ["stress-on-evolu-store", "stress-on-all-together", "stress-on-full-all-together"].map(String),
);
/** One about Evolu, where the project's stores haven't it. */
export const stressNotForThisRun: NotForThisRun = ({ project, tags }) =>
  tags.some((tag) => String(tag) === "store-setup:with-evolu") && !WITH_EVOLU.has(project)
    ? STORE_SETUP
    : null;
