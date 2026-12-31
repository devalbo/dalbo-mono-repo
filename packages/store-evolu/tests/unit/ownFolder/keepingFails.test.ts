import { createQueryBuilder } from "@evolu/common";
import { dirname } from "node:path";
import {
  type DalboFacts,
  factIdSchema,
  FACTS,
  factTypeNameSchema,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { NO_RELAY, steppedClock } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, type EvoluKeeping, evoluKeeping } from "dalbo-store-evolu";
import { describe, expect, it } from "vitest";
import { inDatabase } from "#src/node/keeping/inDatabase.ts";
import { AGENT_A, running } from "#tests/helpers/evoluFolder.ts";
import { oneSlice, VK7 } from "#tests/helpers/oneSlice.ts";
import { spoiltIn } from "#tests/unit/faults/spoiltIn.ts";

/** Evolu's store looked after where a database can't be read, and where a row was never in it (slice-062b). */

const keptIn = evoluKeeping(DALBO_EVOLU, {
  relay: NO_RELAY,
  clock: steppedClock(0),
  running,
  lockWait: TEN_SECONDS,
});
const SLICE_ADDED = factTypeNameSchema.parse("sliceAdded");
const NEVER_HERE = factIdSchema.parse(`${"D".repeat(21)}A`);

const GONE = [{ type: SLICE_ADDED, id: NEVER_HERE }];

type Kept = EvoluKeeping<DalboFacts>;

describe("an author's file that's no database, where their store is looked after", () => {
  it.each([
    { what: "brought up", asked: (kept: Kept) => kept.broughtUp() },
    {
      what: "read as it was written",
      asked: (kept: Kept) => kept.rowsAsWritten(new Map([[SLICE_ADDED, FACTS.sliceAdded]])),
    },
    {
      what: "written again",
      asked: (kept: Kept) => kept.rewritten({ runner: AGENT_A, gone: GONE, rows: [] }),
    },
  ])(
    "is named, with SQLite's number: $what",
    { tags: ["test-id:U-EVOLU-FAILS-01", "guarantee:store/trouble-names-the-store"] },
    async ({ asked }) => {
      // Arrange
      const { folder } = await spoiltIn("");
      const kept = keptIn(storeFolderSchema.parse(dirname(folder)));

      // Act
      const asking = asked(kept);

      // Assert
      await expect(asking).rejects.toMatchObject({
        name: "StoreUnreadableError",
        failed: { is: "database", author: AGENT_A },
        errcode: 26,
      });
    },
  );
});

describe("a row to delete that a database never held", () => {
  it("is given no mark there", { tags: ["test-id:U-EVOLU-FAILS-02"] }, async () => {
    // Arrange
    const folder = await oneSlice();
    const kept = keptIn(storeFolderSchema.parse(dirname(folder)));

    // Act
    await kept.rewritten({ runner: VK7, gone: GONE, rows: [] });

    // Assert
    const { tables } = DALBO_EVOLU;
    const every = createQueryBuilder(tables)((db) => db.selectFrom("sliceAdded").select("id"));
    const rows = await inDatabase(tables, { folder, author: VK7 }, ({ evolu }) =>
      evolu.loadQuery(every, { cache: false }),
    );
    expect(rows).toHaveLength(1);
    expect(rows).not.toContainEqual({ id: NEVER_HERE });
  });
});
