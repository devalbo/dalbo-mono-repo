import {
  type SetsFor,
  type StoreSet,
  type StoreSetup,
  storeSetupSchema,
  STORE_SETS,
} from "#tests/helpers/sets/sets.contract.ts";

/**
 * Which store sets a scenario runs on, by its `store-setup` tag and the run (slice-031d): all the stores
 * together in an ordinary check, unless it's about one alone; and in a whole one, each it could differ on.
 */

interface Row {
  readonly check: readonly StoreSet[];
  readonly whole: readonly StoreSet[];
}

const same = (...sets: readonly StoreSet[]): Row => ({ check: sets, whole: sets });
/** On all the stores together, and in a whole run on `alone` too. */
const andAlone = (...alone: readonly StoreSet[]): Row => ({
  check: ["all-together"],
  whole: [...alone, "all-together"],
});

const TABLE: Readonly<Record<StoreSetup, Row>> = {
  any: andAlone("sqlite", "evolu", "jsonl-fs"),
  each: same(...STORE_SETS),
  "with-sqlite": andAlone("sqlite"),
  "with-evolu": andAlone("evolu"),
  "with-json": andAlone("jsonl-fs"),
  "folder-lock": andAlone("evolu", "jsonl-fs"),
  "without-json": same("sqlite", "evolu"),
  // About a store that version 1 made, and it had no JSON store: so never where that's the only one.
  "not-json-alone": andAlone("sqlite", "evolu"),
  single: same("sqlite", "evolu", "jsonl-fs"),
  "sqlite-only": same("sqlite"),
  "evolu-only": same("evolu"),
  "json-only": same("jsonl-fs"),
  "all-together": same("all-together"),
  "sqlite-and-evolu": same("all-together"),
  // It opens no store, so once is all there is to see.
  none: same("all-together"),
};

export const setsFor: SetsFor = (setup, run) => {
  const row = TABLE[setup];
  return new Set(run === "check" || run === "quick" ? row.check : row.whole);
};

const SETUP_TAG = /^@?store-setup:/u;

/** A scenario's `store-setup`, its Rule's or its Feature's; `any` where it has none. A test has one at most (slice-031f). */
export const storeSetupOf = (tags: readonly unknown[]): StoreSetup =>
  storeSetupSchema.parse(
    tags
      .map(String)
      .find((tag) => SETUP_TAG.test(tag))
      ?.replace(SETUP_TAG, "") ?? "any",
  );
