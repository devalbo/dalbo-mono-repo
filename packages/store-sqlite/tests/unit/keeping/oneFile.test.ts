import { cpSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { agentSchema, factTypeNameSchema, storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { factOf, NODE_TIMING, sliceAddedFact } from "dalbo-facts/shared-test";
import { DALBO_SQLITE, migrationsFolderSchema, sqliteKeeping } from "dalbo-store-sqlite";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { LISTS } from "#tests/helpers/listed.ts";

/** What `StoreKeeping` asks for the stores that have a database an author, of SQLite's, which has one for everybody (slice-062b, Design 5 and 6). */

const ME = agentSchema.parse("cl-rv1");
const ANOTHER = agentSchema.parse("cl-vk7");
const WAITING = { lockWait: TEN_SECONDS, timing: NODE_TIMING };
const keptIn = sqliteKeeping(DALBO_SQLITE, WAITING);
const emptyFolder = () => storeFolderSchema.parse(tempFolder("dalbo-one-file-"));
const kept = () => keptIn(emptyFolder());

/** The migrations of the dalbo before this one: all but the last. */
const migrationsBefore = () => {
  const last = readdirSync(DALBO_SQLITE.migrations).toSorted().at(-1);
  const to = join(emptyFolder(), "migrations");
  const filter = (from: typeof to) => basename(from) !== last;
  cpSync(DALBO_SQLITE.migrations, to, { recursive: true, filter });
  return migrationsFolderSchema.parse(to);
};

describe("SQLite's store brought up", () => {
  it(
    "makes nothing where there's nothing, and opens nobody's",
    { tags: ["test-id:U-SQLITE-FILE-01", "guarantee:store/looking-makes-nothing"] },
    async () => {
      // Arrange
      const store = kept();

      // Act
      const opened = await store.broughtUp();

      // Assert
      expect(opened).toStrictEqual([]);
      expect(store.isThere()).toBe(false);
    },
  );

  it(
    "gives one the dalbo before made this dalbo's list, and opens nobody's",
    {
      tags: [
        "test-id:U-SQLITE-FILE-02",
        "guarantee:store/brought-up-keeps-all",
        "guarantee:store/knows-its-version",
      ],
    },
    async () => {
      // Arrange
      const folder = emptyFolder();
      const older = sqliteKeeping({ ...DALBO_SQLITE, migrations: migrationsBefore() }, WAITING);
      await older(folder).madeFor(ME);

      // Act
      const opened = await keptIn(folder).broughtUp();

      // Assert
      expect(opened).toStrictEqual([]);
      const found = await keptIn(folder).listFound();
      expect(found).toStrictEqual({ is: "list", migrations: LISTS.own });
    },
  );
});

describe("SQLite's store, made for one author", () => {
  it(
    "is ready for another, and gives every row, whoever wrote it",
    { tags: ["test-id:U-SQLITE-FILE-03", "guarantee:store/every-fact-once"] },
    async () => {
      // Arrange
      const store = kept();
      await store.madeFor(ME);
      await using mine = await store.opened(ME);
      await using theirs = await store.opened(ANOTHER);
      await mine.write([sliceAddedFact({})]);
      await theirs.write([sliceAddedFact({ sliceId: "slice-002" })]);

      // Act
      await using every = await store.everyRow();
      const rows = await every.list("sliceAdded");

      // Assert
      expect(new Set(rows.map(({ author }) => author))).toStrictEqual(new Set([ME, ANOTHER]));
    },
  );
});

describe("SQLite's store, the same rewrite asked for twice, as after a stop", () => {
  it(
    "ends as it did the first time, and nobody's database is made",
    { tags: ["test-id:U-SQLITE-FILE-04", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const store = kept();
      await store.madeFor(ME);
      await using open = await store.opened(ME);
      const { ids } = await open.write([sliceAddedFact({})]);
      const rewriting = {
        runner: ME,
        gone: [...ids].map((id) => ({ type: factTypeNameSchema.parse("sliceAdded"), id })),
        rows: [...ids].map((id) => ({ id, author: ANOTHER, fact: factOf("rowLabelled", {}) })),
      };
      await store.rewritten(rewriting);
      const once = await open.list("rowLabelled");

      // Act
      const made = await store.rewritten(rewriting);

      // Assert
      expect(made).toStrictEqual([]);
      await expect(open.list("rowLabelled")).resolves.toStrictEqual(once);
      await expect(open.list("sliceAdded")).resolves.toStrictEqual([]);
    },
  );
});
