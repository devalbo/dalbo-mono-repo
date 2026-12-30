import { describe, expect, it } from "vitest";
import { importFacts } from "#src/commands/store/import.ts";
import { type Agent, repoIdSchema, repoSchema, jsonRootSchema } from "dalbo-facts";
import { setUpFor } from "#src/facts/layout/setUp.ts";
import { cli } from "#tests/helpers/cli.ts";
import { exportedOf, textsOf, ZIP, zipWith } from "#tests/helpers/exportZips.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { LOCK_FOLDER } from "dalbo-store-json/shared-test";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import {
  CLANKER,
  DEVALBO,
  IN_REPO,
  IMPORT_ARGS,
  type workspace,
} from "#tests/helpers/sliceCommands.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { FACTS, intoWith, refusal } from "#tests/unit/commands/store/importing/zipsImported.ts";

/** Each row a store holds, whatever its order: the fact, and its author. */
const held = (rows: ReturnType<typeof workspace>["rows"]["sqlite"]) =>
  new Set([...rows.values()].map(({ fact, author }) => ({ fact, author })));

type Database = "sqlite" | "evolu";

describe("facts import (slice-003a2d, Designs 3 to 5)", () => {
  // Whoever runs it fills a store that takes anybody's rows; Evolu's, each author their own.
  it.each<readonly [Database | "parity", readonly Database[], readonly Agent[]]>([
    ["sqlite", ["sqlite"], [DEVALBO]],
    ["evolu", ["evolu"], [DEVALBO, CLANKER]],
    ["parity", ["sqlite", "evolu"], [DEVALBO, DEVALBO, CLANKER]],
  ])(
    "builds %s from the zip, each author's rows theirs, checks it, then writes its config",
    async (store, over, authors) => {
      // Arrange
      const exported = await exportedOf(FACTS);
      const fake = intoWith(exported, { store });

      // Act
      const done = await cli(fake, "facts", "import", "facts.zip");

      // Assert
      expect(done).toStrictEqual({
        code: 0,
        printed: [
          `dalbo: imported 2 sliceAdded, 1 sliceStateSet, 1 sliceStartedOnBranch into /home/me/.local/share/dalbo/0123456789ab, as ${store}, for devalbo, clanker-d-albo-1`,
          "dalbo: checked: the store exports as the zip",
        ],
      });
      const made = over.map((one) => `made ${one}`);
      expect(fake.layout.imported).toStrictEqual(["begun", ...made, "done"]);
      expect(fake.layout.written).toStrictEqual([
        setUpFor([], { store, root: null }, fake.ctx.facts.known, {
          id: repoIdSchema.parse(FAKE_REPO.id),
          name: repoSchema.parse(FAKE_REPO.name),
        }).config,
      ]);
      expect(fake.opened.map(({ choice }) => choice.author)).toStrictEqual(authors);
      expect(over.map((one) => held(fake.rows[one]))).toStrictEqual(over.map(() => new Set(FACTS)));
    },
  );
});

describe("facts import of a zip with no rows", () => {
  it("builds an empty store from a zip with no rows, for no one", async () => {
    // Arrange
    const exported = await exportedOf([]);
    const fake = intoWith(exported, { store: "sqlite" });

    // Act
    const done = await cli(fake, "facts", "import", "facts.zip");

    // Assert
    expect(done.printed[0]).toBe(
      "dalbo: imported no rows into /home/me/.local/share/dalbo/0123456789ab, as sqlite, for no one's",
    );
    expect(fake.layout.imported).toStrictEqual(["begun", "made sqlite", "done"]);
  });
});

/** Its slices' rows in another order than export writes them: the store keeps them, and exports them in its own. */
const swapped = (texts: ReturnType<typeof textsOf>) => {
  const slices = texts["sliceAdded.csv"] ?? "";
  const [columns = "", first = "", second = "", ...rest] = slices.split("\r\n");
  return { ...texts, "sliceAdded.csv": [columns, second, first, ...rest].join("\r\n") };
};

describe("facts import's check (Design 5)", () => {
  it("is refused, IMPORT_CHECK_FAILED, when what it built doesn't export as the zip, keeping none", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const texts = textsOf(exported);
    const zip = await zipWith(swapped(texts), {});
    const fake = intoWith(zip, { store: "sqlite" });

    // Act, Assert
    await expect(refusal(fake)).resolves.toBe(
      `dalbo: IMPORT_CHECK_FAILED: the store built from ${ZIP} doesn't export as it: sqlite's sliceAdded.csv differs\n  nothing was kept: its rows aren't as dalbo writes them`,
    );
    expect(fake.layout.imported).toStrictEqual(["begun", "made sqlite", "dropped"]);
  });

  it("is refused when the JSON store built doesn't export as the zip, its root left (item 166)", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = intoWith(exported, { store: "jsonl-fs" });
    const built = jsonRootSchema.parse(
      "/home/me/.local/share/dalbo/0123456789ab/dalbo-store-importing/json",
    );
    const extra = sliceAddedFact({ sliceId: "slice-009" });
    const opened = await fake.json.open(DEVALBO, { at: { root: built, lockFolder: LOCK_FOLDER } });
    await opened.write([extra]);

    // Act
    const { printed } = await cli(fake, "facts", "import", "facts.zip", "--root", "/records");

    // Assert
    expect(printed[0]).toContain("jsonl-fs's sliceAdded.csv differs");
    expect([...fake.json.files.keys()].filter((at) => at.startsWith("/records/"))).toStrictEqual(
      [],
    );
  });
});

describe("facts import's check, or a write, failing (Design 5)", () => {
  it("is refused when Evolu's authors together don't hold what was written", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = intoWith(exported, { store: "evolu", rowsLostOf: "evolu" });

    // Act, Assert
    await expect(refusal(fake)).resolves.toContain("evolu's sliceAdded.csv differs");
    expect(fake.layout.imported.at(-1)).toBe("dropped");
  });

  it("drops what it built when a write fails, and says why", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = intoWith(exported, { store: "sqlite", failing: "sqlite" });

    // Act, Assert
    await expect(importFacts(fake.ctx, IN_REPO, IMPORT_ARGS, path(ZIP))).rejects.toThrow(
      "disk full",
    );
    expect(fake.layout.imported).toStrictEqual(["begun", "made sqlite", "dropped"]);
    expect(fake.layout.written).toStrictEqual([]);
  });
});
