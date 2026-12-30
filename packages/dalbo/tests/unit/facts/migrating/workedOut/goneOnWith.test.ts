import { heldStoreSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { broughtInOrder } from "#src/facts/migrating/workedOut/broughtInOrder.ts";
import { eachGets } from "#src/facts/migrating/workedOut/eachGets.ts";
import { foundIn, toHold } from "#src/facts/migrating/workedOut/toHold.ts";
import { fakeStore } from "#tests/helpers/fakeFolder/storeWords.ts";
import { OLD_MESSAGES, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { takesAnything } from "dalbo-store-interface";

/** A run that somebody else had begun, gone on with (slice-062h, Design 3): the labels are still theirs. */

type Given = Parameters<StoreToMigrate["keeping"]["rewritten"]>[0];

const { evolu: EVOLU } = heldStoreSchema.enum;
const AS = { runner: VK7, labelsBy: REWRITER.runner };
const nothing = (): Promise<void> => Promise.resolve();
const DOES_NOTHING = {
  keep: nothing,
  backUp: nothing,
  fill: nothing,
  version: nothing,
  notes: nothing,
  forget: nothing,
};

/** A store with the old messages, and what it's given put in `given`. */
const storeGiven = (given: Set<Given>): StoreToMigrate =>
  fakeStore(
    EVOLU,
    {
      isThere: () => true,
      broughtUp: () => Promise.resolve([]),
      rewritten: (rewriting) => {
        given.add(rewriting);
        return Promise.resolve([rewriting.runner]);
      },
    },
    () => Promise.resolve(OLD_MESSAGES),
  );

describe("a run that somebody else had begun", () => {
  it("gives a store the labels as theirs, after the rest and what goes", async () => {
    // Arrange
    const found = foundIn([{ store: EVOLU, rows: OLD_MESSAGES }]);
    const hold = await toHold(found, new Set(OLD_MESSAGES.map(({ id }) => id)), REWRITER);
    const gets = await eachGets(hold, { ...AS, own: OLD_MESSAGES, ...takesAnything });
    const given = new Set<Given>();
    const plan = { of: storeGiven(given), lacked: [], ...gets };

    // Act
    const by = { ...AS, older: new Set<typeof EVOLU>() };
    const brought = await broughtInOrder({ each: [plan], lost: [] }, by, DOES_NOTHING);

    // Assert
    expect(brought.get(EVOLU)).toStrictEqual([VK7, REWRITER.runner]);
    const isTheirs = [...given].map(({ rows }) =>
      rows.map(({ author }) => author === REWRITER.runner),
    );
    expect(isTheirs.map((each) => [...new Set(each)])).toStrictEqual([[false], [true]]);
    expect([...given].map(({ gone }) => gone.length)).toStrictEqual([OLD_MESSAGES.length, 0]);
  });
});
