import {
  type Agent,
  type DalboFacts,
  factIdSchema,
  FACTS,
  type FactSchema,
  type FactTypeName,
  factTypeNameSchema,
  type StoreFolder,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import {
  factOf,
  NO_RELAY,
  sliceAddedFact,
  stateSetFact,
  steppedClock,
} from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluKeeping } from "dalbo-store-evolu";
import type { KindsAsWritten, Rewriting } from "dalbo-store-interface";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { AGENT_A, AGENT_B, running } from "#tests/helpers/evoluFolder.ts";
import { NEW, VK7 } from "#tests/helpers/oneSlice.ts";

/** Evolu's store in a folder, asked what's asked of any store that's looked after (slice-062b). */

const keptIn = evoluKeeping(DALBO_EVOLU, {
  relay: NO_RELAY,
  clock: steppedClock(0),
  running,
  lockWait: TEN_SECONDS,
});
const emptyFolder = () => storeFolderSchema.parse(tempFolder("dalbo-kept-"));
const SLICE_ADDED = factTypeNameSchema.parse("sliceAdded");
const KINDS: KindsAsWritten = new Map<FactTypeName, FactSchema>([
  [SLICE_ADDED, FACTS.sliceAdded],
  [factTypeNameSchema.parse("sliceStateSet"), FACTS.sliceStateSet],
]);
const RUN_STARTED = factTypeNameSchema.parse("runStarted");
const OTHER = factIdSchema.parse(`${"C".repeat(21)}A`);

/** One slice written by each of `authors`, in their own database. */
const writtenBy = async (folder: StoreFolder, authors: readonly Agent[]): Promise<void> => {
  for (const author of authors) {
    await using store = await keptIn(folder).opened(author);
    await store.write([sliceAddedFact({})]);
  }
};
const heldIn = async (folder: StoreFolder) => {
  const rows = await keptIn(folder).rowsAsWritten(KINDS);
  return rows.map(({ type, author }) => `${type} ${String(author)}`).toSorted();
};

describe("Evolu's store in a folder with nothing in it", () => {
  it(
    "isn't there, has no row and nobody to bring up, and nothing is made by asking",
    {
      tags: [
        "test-id:U-EVOLU-KEEPING-01",
        "guarantee:store/looking-makes-nothing",
        "also-in:STORE-17",
      ],
    },
    async () => {
      // Arrange
      const kept = keptIn(emptyFolder());

      // Act
      const authors = await kept.broughtUp();
      const rows = await kept.rowsAsWritten(KINDS);

      // Assert
      expect(authors).toStrictEqual([]);
      expect(rows).toStrictEqual([]);
      expect(kept.isThere()).toBe(false);
    },
  );

  it(
    "is there once it's made for somebody, who's then brought up",
    { tags: ["test-id:U-EVOLU-KEEPING-02"] },
    async () => {
      // Arrange
      const kept = keptIn(emptyFolder());

      // Act
      await kept.madeFor(AGENT_A);
      const authors = await kept.broughtUp();

      // Assert
      expect(authors).toStrictEqual([AGENT_A]);
      expect(kept.isThere()).toBe(true);
    },
  );
});

describe("Evolu's rows, each author's in their own database", () => {
  it(
    "are all read as they were written, whoever wrote them, each field with its value",
    { tags: ["test-id:U-EVOLU-KEEPING-03", "guarantee:store/old-rows-as-they-were"] },
    async () => {
      // Arrange
      const folder = emptyFolder();
      await writtenBy(folder, [AGENT_A, AGENT_B]);
      const { type, ...fields } = sliceAddedFact({});

      // Act
      const rows = await keptIn(folder).rowsAsWritten(KINDS);

      // Assert
      const authors = new Set(rows.map(({ author }) => author));
      expect(authors).toStrictEqual(new Set([AGENT_A, AGENT_B]));
      expect(rows.map((row) => row.fields)).toStrictEqual([fields, fields]);
      expect(new Set(rows.map((row) => row.type))).toStrictEqual(new Set([type]));
    },
  );
});

describe("Evolu's rows as they were written, and as an export has them", () => {
  it(
    "have a yes or no as one, and not as the number it's kept as",
    { tags: ["test-id:U-EVOLU-KEEPING-08", "guarantee:store/old-rows-as-they-were"] },
    async () => {
      // Arrange
      const folder = emptyFolder();
      const { type: _type, ...fields } = factOf("runStarted", {});
      await using store = await keptIn(folder).opened(AGENT_A);
      await store.write([factOf("runStarted", {})]);

      // Act
      const rows = await keptIn(folder).rowsAsWritten(new Map([[RUN_STARTED, FACTS.runStarted]]));

      // Assert
      expect(rows.map((row) => row.fields)).toStrictEqual([fields]);
      expect(Object.values(fields)).toContain(false);
    },
  );

  it(
    "are all in what an export reads, and in what one author has open",
    { tags: ["test-id:U-EVOLU-KEEPING-04", "guarantee:store/every-fact-once"] },
    async () => {
      // Arrange
      const folder = emptyFolder();
      await writtenBy(folder, [AGENT_A, AGENT_B]);

      // Act
      await using every = await keptIn(folder).everyRow();
      const exported = await every.list("sliceAdded");
      await using own = await keptIn(folder).opened(AGENT_A);
      const read = await own.list("sliceAdded");

      // Assert
      expect(new Set(exported.map(({ author }) => author))).toStrictEqual(
        new Set([AGENT_A, AGENT_B]),
      );
      expect(read).toHaveLength(2);
    },
  );
});

/** Both authors' slices, gone, and a state of `author`'s in their place. */
const rewriting = async (folder: StoreFolder, author: Agent): Promise<Rewriting<DalboFacts>> => {
  const rows = await keptIn(folder).rowsAsWritten(KINDS);
  return {
    runner: VK7,
    gone: rows.map(({ type, id }) => ({ type: factTypeNameSchema.parse(type), id })),
    rows: [
      { id: NEW, author, fact: stateSetFact({}) },
      { id: OTHER, author: VK7, fact: stateSetFact({}) },
    ],
  };
};

describe("Evolu's old rows written again", () => {
  it(
    "are gone from each database that held them, the new ones in their author's, and the runner's made",
    { tags: ["test-id:U-EVOLU-KEEPING-05", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const folder = emptyFolder();
      await writtenBy(folder, [AGENT_A, AGENT_B]);
      const asked = await rewriting(folder, AGENT_A);

      // Act
      const made = await keptIn(folder).rewritten(asked);

      // Assert
      const held = await heldIn(folder);
      expect(made).toStrictEqual([VK7]);
      expect(held).toStrictEqual(["sliceStateSet agent-a", "sliceStateSet cl-vk7"]);
    },
  );

  it(
    "end the same asked again, and nobody's database is made then",
    { tags: ["test-id:U-EVOLU-KEEPING-06", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const folder = emptyFolder();
      await writtenBy(folder, [AGENT_A]);
      const asked = await rewriting(folder, AGENT_A);
      await keptIn(folder).rewritten(asked);

      // Act
      const made = await keptIn(folder).rewritten(asked);

      // Assert
      const held = await heldIn(folder);
      expect(made).toStrictEqual([]);
      expect(held).toStrictEqual(["sliceStateSet agent-a", "sliceStateSet cl-vk7"]);
    },
  );
});

describe("Evolu's old rows that can't all be written again", () => {
  it(
    "are refused, none changed, where one's author has no database here",
    { tags: ["test-id:U-EVOLU-KEEPING-07", "guarantee:store/rewritten-whole"] },
    async () => {
      // Arrange
      const folder = emptyFolder();
      await writtenBy(folder, [AGENT_A]);
      const asked = await rewriting(folder, AGENT_B);

      // Act
      const refused = keptIn(folder).rewritten(asked);

      // Assert
      await expect(refused).rejects.toThrow(
        `sliceStateSet ${NEW} is agent-b's, whose Evolu database isn't here to write it in`,
      );
      const held = await heldIn(folder);
      expect(held).toStrictEqual(["sliceAdded agent-a"]);
    },
  );
});
