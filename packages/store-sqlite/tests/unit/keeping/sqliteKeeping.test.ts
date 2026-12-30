import { sqliteKeeping, DALBO_SQLITE } from "dalbo-store-sqlite";
import { writeFileSync } from "node:fs";
import {
  agentSchema,
  FACTS,
  factTypeNameSchema,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { factOf, NODE_TIMING, sliceAddedFact } from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { LISTS } from "#tests/helpers/listed.ts";
import { fileIn } from "#tests/helpers/madeFile.ts";

/** SQLite's store in a folder, asked all that's asked of a store that's looked after (slice-062a). */

const BUILDER = agentSchema.parse("cl-rv1");
const keptIn = sqliteKeeping(DALBO_SQLITE, { lockWait: TEN_SECONDS, timing: NODE_TIMING });
const SLICE_ADDED = factTypeNameSchema.parse("sliceAdded");
const emptyFolder = () => storeFolderSchema.parse(tempFolder("dalbo-kept-"));

describe("what a folder's store is found to be", () => {
  it(
    "is no file, and not there, in an empty folder, and makes none by being asked",
    {
      tags: [
        "test-id:U-SQLITE-KEEPING-01",
        "guarantee:store/looking-makes-nothing",
        "also-in:STORE-17",
      ],
    },
    async () => {
      // Arrange
      const kept = keptIn(emptyFolder());

      // Act
      const found = await kept.listFound();

      // Assert
      expect(found).toStrictEqual({ is: "no-file" });
      expect(kept.isThere()).toBe(false);
    },
  );
});

describe("what a folder's store is found to be from the file there", () => {
  it(
    "is none for an empty file, and why for one that's no database",
    {
      tags: [
        "test-id:U-SQLITE-KEEPING-02",
        "guarantee:store/knows-its-version",
        "guarantee:store/trouble-names-the-store",
      ],
    },
    async () => {
      // Arrange
      const folder = emptyFolder();
      writeFileSync(fileIn(folder), "");

      // Act
      const empty = await keptIn(folder).listFound();
      writeFileSync(fileIn(folder), "x".repeat(200));
      const odd = await keptIn(folder).listFound();

      // Assert
      expect(empty).toStrictEqual({ is: "none" });
      expect(odd).toStrictEqual({
        is: "unreadable",
        why: "file is not a database",
        problem: { is: "sqlite", number: 26 },
      });
    },
  );
});

describe("what a folder's store is found to be once it's made", () => {
  it(
    "is this dalbo's list, and there, once it's made for somebody to write",
    { tags: ["test-id:U-SQLITE-KEEPING-03", "guarantee:store/knows-its-version"] },
    async () => {
      // Arrange
      const kept = keptIn(emptyFolder());

      // Act
      await kept.madeFor(BUILDER);

      // Assert
      await expect(kept.listFound()).resolves.toStrictEqual({ is: "list", migrations: LISTS.own });
      expect(kept.isThere()).toBe(true);
    },
  );
});

describe("a folder's store, written, copied and written again", () => {
  it(
    "gives a copy what it held, as it was written, and keeps the copy apart",
    { tags: ["test-id:U-SQLITE-KEEPING-04", "guarantee:store/copied-whole"] },
    async () => {
      // Arrange
      const [kept, copy] = [keptIn(emptyFolder()), emptyFolder()];
      await kept.madeFor(BUILDER);
      const fact = sliceAddedFact({});
      await using store = await kept.opened(BUILDER);
      const { ids } = await store.write([fact]);
      const [id] = ids;

      // Act
      await kept.copiedTo(copy);
      await store.write([sliceAddedFact({ sliceId: "slice-002" })]);

      // Assert
      const kinds = new Map([[SLICE_ADDED, FACTS.sliceAdded]]);
      const { type, ...fields } = fact;
      const rows = await keptIn(copy).rowsAsWritten(kinds);
      expect(rows).toStrictEqual([{ type, id, author: BUILDER, fields, at: null }]);
    },
  );
});

describe("a folder's store, its old rows written again", () => {
  it(
    "takes out the rows that are gone and keeps those given, whoever wrote them",
    { tags: ["test-id:U-SQLITE-KEEPING-05", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const kept = keptIn(emptyFolder());
      await kept.madeFor(BUILDER);
      await using store = await kept.opened(BUILDER);
      const { ids } = await store.write([sliceAddedFact({})]);
      const gone = [...ids];
      const label = factOf("rowLabelled", {});
      const author = agentSchema.parse("cl-vk7");

      // Act
      await kept.rewritten({
        runner: BUILDER,
        gone: gone.map((id) => ({ type: SLICE_ADDED, id })),
        rows: gone.map((id) => ({ id, author, fact: label })),
      });

      // Assert
      await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
      await expect(store.list("rowLabelled")).resolves.toMatchObject(
        gone.map((id) => ({ id, author })),
      );
    },
  );
});

describe("a folder's store that can't be opened", () => {
  it(
    "rejects, never throws at once, where the file can't be opened",
    { tags: ["test-id:U-SQLITE-KEEPING-06"] },
    async () => {
      // Arrange
      const folder = emptyFolder();
      writeFileSync(fileIn(folder), "x".repeat(200));

      // Act
      const opening = keptIn(folder).opened(null);

      // Assert
      await expect(opening).rejects.toThrow("file is not a database");
    },
  );
});
