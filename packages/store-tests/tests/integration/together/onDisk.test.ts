import {
  type Agent,
  agentSchema,
  type DalboFacts,
  type FactStore,
  type FactId,
  type FilePath,
  filePathSchema,
  type HeldStore,
  type KeptOf,
  STORE_FILES,
  TEN_SECONDS,
} from "dalbo-facts";
import { idOf, NO_RELAY, NODE_TIMING, sliceAddedFact, steppedClock } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "dalbo-store-evolu";
import { DALBO_SQLITE, openSqliteStore } from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { nodeProcesses } from "dalbo/shared-test";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { madeIn, openIn, storeFolderIn } from "#tests/helpers/realStores.ts";

/** SQLite and Evolu together on disk, what each has put there behind the other's back (slice-062f; before it, dalbo's own). */

const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");
const [ONE, TWO] = [sliceAddedFact({}), sliceAddedFact({ sliceId: "slice-002" })];

/** The two made in a folder of the test's own. */
const made = async (): Promise<FilePath> => {
  const top = filePathSchema.parse(tempFolder("dalbo-together-"));
  await madeIn(top, "sqlite and evolu", AGENT_A);
  return top;
};
const together = (top: FilePath) => openIn(top, "sqlite and evolu")(AGENT_A, TEN_SECONDS);

/** SQLite alone, as what's done behind the pair is. */
const inSqlite = (top: FilePath): FactStore<DalboFacts> =>
  openSqliteStore(DALBO_SQLITE, sqliteIn(storeFolderIn(top)), AGENT_A, TEN_SECONDS, NODE_TIMING);
/** An author's own Evolu, alone. */
const inEvolu = (top: FilePath, author: Agent): Promise<FactStore<DalboFacts>> => {
  const folder = join(storeFolderIn(top), STORE_FILES.evolu);
  return openEvoluStore(DALBO_EVOLU, {
    folder: evoluFolderSchema.parse(folder),
    author,
    relay: NO_RELAY,
    clock: steppedClock(0),
    running: nodeProcesses.running,
  });
};

const keptIn = async (
  store: FactStore<DalboFacts>,
  rows: readonly KeptOf<DalboFacts>[],
): Promise<void> => {
  await store.keep(rows);
  await store[Symbol.asyncDispose]();
};
/** What a list throws where these are missing, and from where. */
const gapsOf = (...each: readonly (readonly [FactId, HeldStore | "neither"])[]) => ({
  name: "StoreParityError",
  gaps: each.map(([id, missingFrom]) => ({ type: "sliceAdded", id, missingFrom })),
});
const rowOf = (fact: typeof ONE, author: Agent): KeptOf<DalboFacts> => ({
  id: idOf(fact, author),
  author,
  fact,
});

describe("SQLite and Evolu on disk, a fact in one alone", () => {
  it(
    "is said where it's in SQLite",
    { tags: ["test-id:I-TOGETHER-01", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const top = await made();
      await keptIn(inSqlite(top), [rowOf(ONE, AGENT_A)]);
      await using both = await together(top);

      // Act
      const listing = both.list("sliceAdded");

      // Assert
      await expect(listing).rejects.toMatchObject(gapsOf([idOf(ONE, AGENT_A), "evolu"]));
    },
  );
});

describe("SQLite and Evolu on disk, one fact by two authors", () => {
  it(
    "is said of each author's own row, the same words by two being two rows",
    { tags: ["test-id:I-TOGETHER-02", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const top = await made();
      await keptIn(inSqlite(top), [rowOf(ONE, AGENT_A)]);
      const evolu = await inEvolu(top, AGENT_B);
      await keptIn(evolu, [rowOf(ONE, AGENT_B)]);
      await using both = await together(top);

      // Act
      const listing = both.list("sliceAdded");

      // Assert
      const gaps = gapsOf([idOf(ONE, AGENT_A), "evolu"], [idOf(ONE, AGENT_B), "sqlite"]);
      await expect(listing).rejects.toMatchObject(gaps);
    },
  );

  it(
    "is said to be missing from neither where they have one id under two authors",
    { tags: ["test-id:I-TOGETHER-03", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const top = await made();
      const theirs = rowOf(ONE, AGENT_B);
      await keptIn(inSqlite(top), [{ ...theirs, author: AGENT_A }]);
      const evolu = await inEvolu(top, AGENT_B);
      await keptIn(evolu, [theirs]);
      await using both = await together(top);

      // Act
      const listing = both.list("sliceAdded");

      // Assert
      await expect(listing).rejects.toMatchObject(gapsOf([theirs.id, "neither"]));
    },
  );
});

describe("SQLite and Evolu on disk, two authors' rows", () => {
  it(
    "are compared with every author's Evolu together, and listed where they're the same",
    { tags: ["test-id:I-TOGETHER-04", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const top = await made();
      const theirs = rowOf(TWO, AGENT_B);
      await keptIn(inSqlite(top), [theirs]);
      const evolu = await inEvolu(top, AGENT_B);
      await keptIn(evolu, [theirs]);
      await using both = await together(top);
      await both.write([ONE]);

      // Act
      const listed = await both.list("sliceAdded");

      // Assert
      const ids = [idOf(ONE, AGENT_A), idOf(TWO, AGENT_B)];
      expect(new Set(listed.map(({ id }) => id))).toStrictEqual(new Set(ids));
    },
  );
});
