import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import { NEW, VK7, as, oneSlice } from "#tests/helpers/oneSlice.ts";
import { describe, expect, it } from "vitest";
import { evoluAuthorsIn, evoluFileOf } from "#src/node/files.ts";
import { mkdir, writeFile } from "node:fs/promises";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { agentSchema } from "dalbo-facts";
import { freshFolder } from "#tests/helpers/evoluFolder.ts";
import { join } from "node:path";
import { openEvoluReader } from "#src/evoluReader.ts";

/** What the Evolu store does that dalbo asks of it when it reads others' databases or brings one up (slice-031b). */

describe("whose databases a folder holds", () => {
  it(
    "is nobody's in a folder with no authors yet",
    { tags: ["test-id:U-EVOLU-AUTHORS-01"] },
    async () => {
      // Arrange
      const folder = freshFolder();
      await mkdir(folder);

      // Act, Assert
      await expect(evoluAuthorsIn(folder)).resolves.toStrictEqual([]);
    },
  );

  it(
    "leaves out an author with a secret and no database, so none is made for them",
    { tags: ["test-id:U-EVOLU-AUTHORS-02"] },
    async () => {
      // Arrange
      const folder = await oneSlice();
      await writeFile(join(folder, "authors", "cl-rv1.secret"), "a secret");
      await writeFile(join(folder, "authors", ".DS_Store"), "a Mac's own");

      // Act, Assert
      await expect(evoluFileOf(folder, agentSchema.parse("cl-rv1"))).resolves.toBeNull();
      await expect(evoluAuthorsIn(folder)).resolves.toStrictEqual([VK7]);
    },
  );
});

describe("an author's database, found by its name", () => {
  it(
    "is the author's own, not one whose name only begins with theirs",
    { tags: ["test-id:U-EVOLU-AUTHORS-05"] },
    async () => {
      // Arrange
      const folder = await oneSlice();

      // Act
      const [shorter, own] = await Promise.all([
        evoluFileOf(folder, agentSchema.parse("cl")),
        evoluFileOf(folder, VK7),
      ]);

      // Assert
      expect(shorter).toBeNull();
      expect(own).toMatch(/\/dalbo-db-cl-vk7-[\w-]{22}\.db$/u);
    },
  );
});

describe("a database open to read", () => {
  it(
    "refuses a write and a keep, naming whose it is, and gives what it holds",
    { tags: ["test-id:U-EVOLU-AUTHORS-03", "guarantee:store/refused-changes-nothing"] },
    async () => {
      // Arrange
      const folder = await oneSlice();
      const reader = await openEvoluReader(DALBO_EVOLU, { folder, author: VK7 });
      const refused = "cl-vk7's Evolu database is open to read: it's never written";

      // Act, Assert
      await expect(reader.write([stateSetFact({})])).rejects.toThrow(refused);
      await expect(reader.keep([])).rejects.toThrow(refused);
      expect(reader.neverTakes([])?.message).toBe(refused);
      await expect(reader.exclusive(() => reader.list("sliceAdded"))).resolves.toHaveLength(1);
      await expect(reader.list("sliceStateSet")).resolves.toStrictEqual([]);
      await reader[Symbol.asyncDispose]();
    },
  );
});

describe("a database asked by id (slice-033c)", () => {
  it(
    "gives a kind's ids alone, and the rows of those asked for that it has",
    { tags: ["test-id:U-EVOLU-AUTHORS-04"] },
    async () => {
      // Arrange
      await using store = await openEvoluStore(DALBO_EVOLU, { ...as, folder: freshFolder() });
      await store.write([sliceAddedFact({}), sliceAddedFact({ sliceId: "slice-002" })]);
      const rows = await store.list("sliceAdded");
      const second = rows.filter(({ sliceId }) => sliceId === "slice-002");

      // Act
      const ids = await store.idsOf("sliceAdded");
      const asked = await store.rowsOf("sliceAdded", new Set([NEW, ...second.map(({ id }) => id)]));

      // Assert
      expect(ids).toStrictEqual(new Set(rows.map(({ id }) => id)));
      expect(asked).toStrictEqual(second);
    },
  );
});
