import { agentSchema, filePathSchema, JSONL_FS } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { storesBy } from "#src/adapters/opening/storesOf.ts";
import { wholeBy } from "#src/adapters/opening/whole.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import { judgedAt } from "#tests/helpers/storeFiles.ts";
import { freshFolder, JSON_CHOICE, realFacts, trioAt } from "./given.ts";

/** A folder's real stores made whole, one of them lost (slice-062h, Design 2). */

const ME = agentSchema.parse("cl-a");

type Row = Parameters<StoreToMigrate["keeping"]["cantTake"]>[1][number];
/** What the store says of `row`, and the rows it has once it's given it. */
const gives = async ({ keeping, rowsFound }: StoreToMigrate, row: Row) => {
  const cantTake = await keeping.cantTake(ME, [row]);
  await keeping.rewritten({ runner: ME, gone: [], rows: [row] });
  const rows = await rowsFound();
  return { cantTake, ids: rows.map(({ id }) => id) };
};

describe("the JSON store, where its files are gone", () => {
  it("is made again, and filled from the others", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const folder = freshFolder();
    const root = filePathSchema.parse(`${folder}-records`);
    const judged = madeStoreOf(folder, trioAt(root));
    const { relay, stillCurrent } = JSON_CHOICE;
    const facts = realFacts();
    const stores = storesBy(facts)({ judged, me: ME, relay, held: null, stillCurrent });
    const others = stores.filter(({ store }) => store !== JSONL_FS);
    await Promise.all(others.map(({ keeping }): Promise<void> => keeping.madeFor(ME)));
    const fact = sliceAddedFact({});
    await using sqlite = await facts.openSqlite(judged, ME);
    await sqlite.keep([{ id: idOf(fact, ME), author: ME, fact }]);

    // Act
    const { copied, made } = await facts.holdingLock(folder, (held) =>
      wholeBy(facts)({
        judged,
        missing: [JSONL_FS],
        tooBig: [],
        author: ME,
        relay,
        held,
        stillCurrent,
        isNotTheStores: () => false,
      }).madeWhole(ME),
    );

    // Assert
    expect(made).toStrictEqual([JSONL_FS]);
    expect(copied.map(({ to }) => to)).toStrictEqual(["evolu", JSONL_FS]);
    expect(facts.isThere(judged, JSONL_FS)).toBe(true);
  });
});

describe("SQLite's store, as a run of facts migrate gives it a row", () => {
  it("says it can take it, and has it once it's given", async () => {
    // Arrange
    const folder = freshFolder();
    await judgedAt(folder);
    const facts = realFacts();
    const fact = sliceAddedFact({});
    const row = { id: idOf(fact, ME), author: ME, fact };

    // Act
    const given = await facts.holdingLock(folder, (held) => {
      const stores = facts.storesToMigrate({
        folder,
        holds: ["sqlite"],
        recordsFolder: null,
        held,
      });
      return Promise.all(stores.map((one): ReturnType<typeof gives> => gives(one, row)));
    });

    // Assert
    expect(given).toStrictEqual([{ cantTake: [], ids: [row.id] }]);
  });
});
