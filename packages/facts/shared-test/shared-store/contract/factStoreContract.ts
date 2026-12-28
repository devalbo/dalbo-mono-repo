import { describe } from "vitest";
import type { Fresh } from "#shared-test/shared-store/cases.ts";
import { sharingBetweenAuthors } from "./authors.ts";
import { allOrNone } from "./batches.ts";
import { withAnother } from "./holding.ts";
import { keepingRefused, keepingRows } from "./keeping.ts";
import { writingAndReading, writingOnce } from "./reading.ts";
import { writingAlone } from "./writes.ts";
import type { FreshStorage, SharedStore } from "#shared-test/shared-store/sharedStore.contract.ts";

/** One dalbo's cases on one kind of store. */
const alone = (kind: SharedStore, fresh: Fresh): void => {
  describe("writing and reading", () => {
    writingAndReading(fresh);
  });
  describe("writing once", () => {
    writingOnce(fresh);
  });
  describe("keeping rows with an id and an author (slice-003a2a, Design 2)", () => {
    keepingRows(kind, fresh);
    keepingRefused(fresh);
  });
  describe("authors", () => {
    sharingBetweenAuthors(fresh);
  });
  describe("batches, all or none", () => {
    allOrNone(kind, fresh);
    writingAlone(kind, fresh);
  });
};

/**
 * What every FactStore does (store.ts), one set of cases run on each of `stores`, its storage given:
 * as a command opens it in dalbo-store-tests (slice-031a), by its own
 * maker in a store's package (slice-031b). Each kind has a test file of its own, so they run beside each other.
 */
export const factStoreContract = (
  freshStorage: FreshStorage,
  ...stores: readonly SharedStore[]
): void => {
  describe.each(stores)("%s: the FactStore contract", (kind) => {
    alone(kind, () => freshStorage(kind));
  });
  // No other process can open the memory store. Each test starts another dalbo, and a test that starts a program has a
  // minute at least (slice-031h).
  const shared = stores.filter((kind) => kind !== "memory");
  describe.each(shared)("%s: the FactStore contract", (kind) => {
    describe("beside another dalbo", { timeout: 60_000 }, () => {
      withAnother(kind, () => freshStorage(kind));
    });
  });
};
