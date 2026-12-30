import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { agentSchema, filePathSchema, JSONL_FS, STORE_FILES } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { keptAtSchema } from "dalbo-store-interface";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { storesBy } from "#src/adapters/opening/storesOf.ts";
import { madeStoreOf } from "#src/facts/layout/version.ts";
import { freshFolder, JSON_CHOICE, realFacts, trioAt } from "./given.ts";

/** Each store of a real folder by itself: made, filled, read, and what it says of itself (slice-062h, Design 8). */

const ME = agentSchema.parse("cl-a");

/** The three stores of a new folder, the JSON store at a root beside it. */
const three = () => {
  const folder = freshFolder();
  const root = filePathSchema.parse(join(dirname(folder), "records"));
  const judged = madeStoreOf(folder, trioAt(root));
  const { relay, held, stillCurrent } = JSON_CHOICE;
  return {
    root,
    judged,
    stores: storesBy(realFacts())({ judged, me: ME, relay, held, stillCurrent }),
  };
};

describe("each store of a folder", () => {
  it("says where it's kept, what it keeps beside that, and who may copy a row into it", () => {
    // Act
    const { root, stores } = three();

    // Assert
    expect(
      stores.map(({ store, keptAt, copiedBy }) => ({ store, keptAt, copiedBy })),
    ).toStrictEqual([
      {
        store: "sqlite",
        keptAt: {
          is: "in-the-folder",
          file: STORE_FILES.sqlite,
          beside: ["dalbo-db.sqlite-wal", "dalbo-db.sqlite-shm"],
        },
        copiedBy: "anybody",
      },
      {
        store: "evolu",
        keptAt: { is: "in-the-folder", file: STORE_FILES.evolu, beside: [] },
        copiedBy: "its-author",
      },
      { store: JSONL_FS, keptAt: { is: "at-a-root", root }, copiedBy: "anybody" },
    ]);
    expect(stores.map(({ keptAt }) => keptAtSchema.safeParse(keptAt).success)).toStrictEqual([
      true,
      true,
      true,
    ]);
  });
});

describe("each store of a new folder", () => {
  it(
    "is there once it's made, and gives back the row it was given",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const { judged, stores } = three();
      const fact = sliceAddedFact({});
      const row = { id: idOf(fact, ME), author: ME, fact };
      const before = stores.map(({ keeping }) => keeping.isThere());

      // Act
      const read = await Promise.all(
        stores.map(async ({ keeping }) => {
          await keeping.madeFor(ME);
          const opened = await keeping.opened(ME);
          await opened.keep([row]);
          await opened[Symbol.asyncDispose]();
          await using every = await keeping.everyRow();
          const rows = await every.list("sliceAdded");
          return rows.map(({ id }) => id);
        }),
      );

      // Assert
      expect(before).toStrictEqual([false, false, false]);
      expect(stores.map(({ keeping }) => keeping.isThere())).toStrictEqual([true, true, true]);
      expect(read).toStrictEqual([[row.id], [row.id], [row.id]]);
      expect(readdirSync(judged.folder)).toContain(STORE_FILES.sqlite);
      expect(existsSync(join(judged.folder, STORE_FILES.evolu))).toBe(true);
    },
  );
});

describe("a folder with no config, so no JSON store named", () => {
  it("hasn't one there", () => {
    // Arrange
    const judged = madeStoreOf(freshFolder(), null);

    // Act, Assert
    expect(realFacts().isThere(judged, JSONL_FS)).toBe(false);
  });
});
