import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import { mustBe } from "#tests/helpers/older/mustBe.ts";
import type { DalboFacts, FactType, OldRow } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { olderRowsOf } from "#src/commands/store/importRows.ts";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { zipNameSchema } from "#src/facts/export/zip.ts";
import { exportedOf, olderTexts, textsOf, ZIP, zipWith } from "#tests/helpers/exportZips.ts";
import { cli } from "#tests/helpers/cli.ts";
import { NOTHING } from "#tests/helpers/fakeLayout.ts";
import { migrationSchema } from "dalbo-store-interface";
import { REWRITES } from "#src/facts/migrating/steps.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { CLANKER, workspace } from "#tests/helpers/sliceCommands.ts";
import { type Text, sliceLine } from "#tests/unit/commands/store/importing/rowFiles.ts";

/** A zip's files as the dalbo before slice-012c exported them, holding `rows` and `more`. */
const olderFiles = (rows: readonly OldRow[], more: Readonly<Record<PropertyKey, Text>>) =>
  new Map(
    Object.entries(olderTexts(rows, more)).map(([name, text]) => [
      zipNameSchema.parse(name),
      new TextEncoder().encode(text),
    ]),
  );

/** Why an older zip's files are refused; thrown when they're read. */
const whyRefused = async (given: ReturnType<typeof olderFiles>) => {
  const read = await olderRowsOf(given, REWRITER);
  if (read.is === "read") throw new Error("read, not refused");
  return read.why;
};

/** An older zip's files read; thrown, saying why, when they're refused. */
const rowsRead = async (given: ReturnType<typeof olderFiles>) => {
  const read = await olderRowsOf(given, REWRITER);
  if (read.is !== "read") throw new Error(read.why);
  return read;
};

describe("a zip from the version before slice-012c's, its rows rewritten (R8; round 7, 24)", () => {
  it("rewrites its old rows as facts migrate does, every other row kept as it was", async () => {
    // Arrange
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);

    // Act
    const read = await rowsRead(olderFiles(OLD_MESSAGES, { "sliceAdded.csv": sliceLine(CLANKER) }));

    // Assert
    expect(read.ids).toStrictEqual(expected.ids);
    const held = [...read.rows.byAuthor.values()].flat().map(({ id }) => id);
    expect(held.toSorted()).toStrictEqual(
      [...expected.written.map(({ id }) => id), idOf(sliceAddedFact({}), CLANKER)].toSorted(),
    );
    const count = (type: FactType<DalboFacts>) =>
      read.rows.counts.find((each) => each.type === type)?.count;
    expect([count("slikRelatesTo"), count("rowLabelled"), count("sliceAdded")]).toStrictEqual([
      2, 7, 1,
    ]);
  });

  it("refuses a row an older dalbo didn't write, naming it, before anything is rewritten", async () => {
    // Arrange
    const answer = mustBe(OLD_MESSAGES.at(3), shownWords("answer"));
    const odd = { ...answer, fields: { ...answer.fields, answersSlikId: "nine" } };

    // Act, Assert
    await expect(whyRefused(olderFiles([odd], {}))).resolves.toMatch(
      /^slikAnswers\.csv's row 1: not a valid slikAnswers as an older dalbo wrote it/u,
    );
  });

  it("refuses its files as this dalbo's are refused: its kinds' files, each read", async () => {
    // Act, Assert
    await expect(whyRefused(olderFiles([], { "slikAnswers.csv": "id\r\n" }))).resolves.toMatch(
      /^slikAnswers\.csv: its columns/u,
    );
  });
});

/** A fake with no store in its folder, the zip given at `ZIP`. */
const into = (zip: Uint8Array, options: Parameters<typeof workspace>[0]) => {
  const fake = workspace({ seen: NOTHING, ...options });
  fake.bytes.set(ZIP, zip);
  return fake;
};

const BEFORE = migrationSchema.parse({ name: "20261214020800_facts", hash: "1".repeat(64) });

const KNOWN = [
  ...VERSION_1,
  BEFORE,
  migrationSchema.parse({ name: REWRITES, hash: "2".repeat(64) }),
];

/** Known with a migration after slice-012c's, which only widens what a row may say (slice-033a's). */
const SINCE = [
  ...KNOWN,
  migrationSchema.parse({ name: "20261222200353_facts", hash: "3".repeat(64) }),
];

describe("facts import of a zip from the version before slice-012c's (R8; round 7, 24)", () => {
  it("builds the store from its rows rewritten, says each old id's new one, and checks it against them", async () => {
    // Arrange
    const zip = await zipWith(olderTexts(OLD_MESSAGES, {}), { version: BEFORE });
    const fake = into(zip, { store: "sqlite", known: KNOWN });

    // Act
    const done = await cli(fake, "facts", "import", "facts.zip");

    // Assert
    expect(done.code).toBe(0);
    const [imported, rewrote, checked] = done.printed;
    expect(imported).toMatch(
      /^dalbo: imported 7 rowLabelled, 2 slikWritten, 2 slikRelatesTo, 1 slikSeen into .+, for cl-vk7, devalbo, cl-albo1$/u,
    );
    expect(rewrote).toMatch(
      /^dalbo: rewrote 5 rows an older dalbo wrote, each written anew and labelled migrated:\n/u,
    );
    expect(checked).toBe("dalbo: checked: the store exports as the zip's rows rewritten");
    const { ids } = await rewriteOld(OLD_MESSAGES, REWRITER);
    expect([...fake.rows.sqlite.keys()].toSorted()).toStrictEqual(
      expect.arrayContaining([...ids.values()].toSorted()),
    );
  });

  it("rewrites them the same with a migration after it", async () => {
    // Arrange
    const zip = await zipWith(olderTexts(OLD_MESSAGES, {}), { version: BEFORE });

    // Act
    const { code, printed } = await cli(
      into(zip, { store: "sqlite", known: SINCE }),
      "facts",
      "import",
      "facts.zip",
    );

    // Assert
    expect([code, printed[1]]).toStrictEqual([0, expect.stringMatching(/^dalbo: rewrote 5 rows/u)]);
  });
});

describe("facts import of a zip older than slice-012c's before (R8; round 7, 24)", () => {
  it("is refused, IMPORT_OLDER, for a zip from before that", async () => {
    // Arrange
    const zip = await zipWith(olderTexts(OLD_MESSAGES, {}), {
      version: mustBe(VERSION_1.at(-1), shownWords("migration")),
    });

    // Act
    const { code, printed } = await cli(
      into(zip, { known: KNOWN }),
      "facts",
      "import",
      "facts.zip",
    );

    // Assert
    expect([code, printed[0]]).toStrictEqual([2, expect.stringMatching(/^dalbo: IMPORT_OLDER: /u)]);
  });
});

describe("facts import of a zip from slice-012c's version, with a migration after it", () => {
  it("reads its rows as they are, none rewritten, every id kept", async () => {
    // Arrange
    const exported = await exportedOf([{ fact: sliceAddedFact({}), author: CLANKER }]);
    const texts = textsOf(exported);
    const zip = await zipWith(texts, { version: mustBe(KNOWN.at(-1), shownWords("migration")) });
    const fake = into(zip, { store: "sqlite", known: SINCE });

    // Act
    const { code, printed } = await cli(fake, "facts", "import", "facts.zip");

    // Assert
    expect([code, printed.at(-1)]).toStrictEqual([
      0,
      "dalbo: checked: the store exports as the zip",
    ]);
  });
});

describe("a zip from before slice-012c's, its rowLabelled its label's rules refuse (slice-012c, M5)", () => {
  it("refuses a declined with no reason, naming the row, before anything is rewritten", async () => {
    // Arrange
    const labelled = mustBe(OLD_MESSAGES.at(4), shownWords("label"));
    const declined = { ...labelled, fields: { ...labelled.fields, label: "declined" } };

    // Act, Assert
    await expect(whyRefused(olderFiles([declined], {}))).resolves.toMatch(
      /^rowLabelled\.csv's row 1: declined: it needs a reason/u,
    );
  });
});
