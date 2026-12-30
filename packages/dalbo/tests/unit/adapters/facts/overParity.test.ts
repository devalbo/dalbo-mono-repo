import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { filePathSchema, JSONL_FS } from "dalbo-facts";
import { sliceAddedFact, snapshot } from "dalbo-facts/shared-test";
import { StoreListDiffersError } from "dalbo-store-interface";
import { parityOver } from "#src/adapters/opening/parity.ts";
import { storeConfigSchema } from "#src/facts/layout/config.ts";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";
import { configOf } from "#tests/helpers/storeConfigs.ts";
import { judgedAt } from "#tests/helpers/storeFiles.ts";
import { freshFolder, JSON_CHOICE, realFacts, trioAt } from "./given.ts";
import { listShortened, trioWithJournal } from "./trioStopped.ts";

/** The two that are kept beside the JSON store, and the three. */
type Beside = "sqlite" | "evolu";
const PAIR: readonly Beside[] = ["sqlite", "evolu"];
const TRIO: readonly (Beside | typeof JSONL_FS)[] = [...PAIR, JSONL_FS];

/** The trio's config with `beside` and the JSON store alone, parity over the two. */
const pairOf = (beside: Beside) => {
  const trio = configOf("trio");
  const kept = trio.stores.filter(({ type }) => type === beside || type === JSONL_FS);
  const parity = { id: "parity", type: "parity", config: { stores: [beside, JSONL_FS] } };
  return storeConfigSchema.parse({ ...trio, stores: [...kept, parity] });
};

describe("factsOver, under parityOver (slice-002a2)", () => {
  it("opens parity over both, through parityOver, its facts in each (slice-002a2)", async () => {
    // Arrange
    const folder = freshFolder();
    const facts = parityOver(realFacts());
    const judged = await judgedAt(folder);
    const parity = await facts.open(judged, { ...JSON_CHOICE, kind: "parity" });

    // Act, Assert
    await expect(parity.write([sliceAddedFact()])).resolves.toMatchObject({
      written: 1,
      skipped: 0,
    });
    await parity[Symbol.asyncDispose]();
    for (const kind of PAIR) {
      const single = await judgedAt(folder);
      const one = await facts.open(single, { ...JSON_CHOICE, kind });
      await expect(one.list("sliceAdded")).resolves.toHaveLength(1);
      await one[Symbol.asyncDispose]();
    }
    for (const kind of PAIR) {
      const single = await judgedAt(folder);
      const every = await facts.everyRow(single, kind);
      await expect(every.list("sliceAdded")).resolves.toMatchObject([{ author: "agent-a" }]);
      await every[Symbol.asyncDispose]();
    }
    const again = await judgedAt(folder);
    await expect(
      realFacts().open(again, {
        ...JSON_CHOICE,
        kind: "parity",
      }),
    ).rejects.toThrow("parity is opened over the stores, by parityOver");
  });
});

describe("parityOver, over two of the three (slice-003a3, Design 5)", () => {
  it.each<readonly [Beside, readonly (Beside | typeof JSONL_FS)[]]>([
    ["sqlite", ["sqlite", JSONL_FS]],
    ["evolu", [JSONL_FS, "evolu"]],
  ])(
    "opens %s and the JSON store, as the config names them, SQLite first, and no third",
    async (beside, inOrder) => {
      // Arrange
      const { ctx, opened } = fakeContext();
      const judged = judgedStoreOf(freshFolder(), { is: "current" }, pairOf(beside));
      const pair = await ctx.facts.open(judged, { ...JSON_CHOICE, kind: "parity" });

      // Act, Assert
      await expect(pair.write([sliceAddedFact()])).resolves.toMatchObject({ written: 1 });

      // Assert
      expect(opened.map(({ choice }) => choice.kind)).toStrictEqual(inOrder);
    },
  );
});

describe("parityOver, a config with Evolu before SQLite", () => {
  it("is said in the config's order, not the lock's", async () => {
    // Arrange
    const pair = configOf("parity");
    const turned = { ...pair, stores: pair.stores.toReversed() };
    const judged = judgedStoreOf(freshFolder(), { is: "current" }, turned);

    // Act
    const { writesTo } = await fakeContext().ctx.facts.open(judged, {
      ...JSON_CHOICE,
      kind: "parity",
    });

    // Assert
    expect(writesTo.stores).toStrictEqual([{ shown: "evolu" }, { shown: "sqlite" }]);
  });
});

describe("factsOver, under parityOver: the trio (slice-003a3, Design 5)", () => {
  it("opens the three on this machine, a fact in each, under the folder's lock", async () => {
    // Arrange
    const folder = freshFolder();
    await judgedAt(folder);
    const root = filePathSchema.parse(join(folder, "..", "records-trio"));
    const judged = judgedStoreOf(folder, { is: "current" }, trioAt(root));
    const facts = parityOver(realFacts());
    const trio = await facts.open(judged, { ...JSON_CHOICE, kind: "parity" });

    // Act, Assert
    await expect(trio.exclusive(() => trio.write([sliceAddedFact()]))).resolves.toMatchObject({
      written: 1,
    });
    await expect(trio.list("sliceAdded")).resolves.toHaveLength(1);
    await trio[Symbol.asyncDispose]();
    for (const kind of TRIO) {
      const one = await facts.open(judged, { ...JSON_CHOICE, kind });
      await expect(one.list("sliceAdded")).resolves.toHaveLength(1);
      await one[Symbol.asyncDispose]();
    }
  });
});

describe("parityOver, SQLite's list not its config's (slice-062, Design 3)", () => {
  it("is refused with a stopped write's journal left as it is, no store written", async () => {
    // Arrange
    const { folder, root, judged } = await trioWithJournal();
    listShortened(folder);
    const before = snapshot(root);

    // Act
    const opened = parityOver(realFacts()).open(judged, { ...JSON_CHOICE, kind: "parity" });

    // Assert
    await expect(opened).rejects.toThrow(StoreListDiffersError);
    expect(snapshot(root)).toStrictEqual(before);
  });

  it("is asked again under the folder's lock, before a journal is replayed, though it was the config's as it was opened", async () => {
    // Arrange
    const { folder, root, judged } = await trioWithJournal();
    const facts = realFacts();
    const openJson: typeof facts.openJson = (at, choice) => {
      listShortened(folder);
      return facts.openJson(at, choice);
    };
    const before = snapshot(root);

    // Act
    const opened = parityOver({ ...facts, openJson }).open(judged, {
      ...JSON_CHOICE,
      kind: "parity",
    });

    // Assert
    await expect(opened).rejects.toThrow(StoreListDiffersError);
    expect(snapshot(root)).toStrictEqual(before);
  });
});
