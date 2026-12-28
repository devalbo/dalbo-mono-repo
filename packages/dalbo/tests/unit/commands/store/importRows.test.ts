import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import type { z } from "zod";
import type { csvTextSchema } from "#src/facts/export/csv.ts";
import { mustBe } from "#tests/helpers/older/mustBe.ts";
import { ANY_FACT } from "../../../../src/commands/factsCopy.ts";
import { FACT_TYPES, type DalboFacts, type FactType, type OldRow } from "dalbo-facts";
import { columnsOf, kindFilesOf } from "../../../../src/commands/store/export.ts";
import { rawRowOf, idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { olderRowsOf, rowsOf } from "../../../../src/commands/store/importRows.ts";
import { rewriteOld } from "../../../../src/facts/migrating/rewrite.ts";
import { type ZipName, zipNameSchema } from "../../../../src/facts/export/zip.ts";
import { exportedOf, olderTexts, textsOf, ZIP, zipWith } from "../../../helpers/exportZips.ts";
import { cli } from "../../../helpers/cli.ts";
import { NOTHING } from "../../../helpers/fakeLayout.ts";
import { VERSION_1 } from "../../../helpers/storeConfigs.ts";
import { migrationSchema } from "../../../../src/facts/layout/config.ts";
import { REWRITES } from "../../../../src/facts/migrating/steps.ts";
import { OLD_MESSAGES, REWRITER } from "../../../helpers/older/oldMessages.ts";
import { CLANKER, DEVALBO, workspace } from "../../../helpers/sliceCommands.ts";

/** A file's text, or a cell of one, before anything has read it. */
type Text = z.input<typeof csvTextSchema>;

const head = (type: FactType<DalboFacts>) => `${columnsOf(type).join(",")}\r\n`;

/** A zip's kinds' files, each empty but for what's given. */
const EMPTY = Object.fromEntries(FACT_TYPES.map((type) => [`${type}.csv`, head(type)]));
const files = (
  texts: Readonly<Record<PropertyKey, Text | Uint8Array>>,
): ReadonlyMap<ZipName, Uint8Array> =>
  new Map(
    Object.entries({ ...EMPTY, ...texts }).map(([name, text]) => [
      zipNameSchema.parse(name),
      typeof text === "string" ? new TextEncoder().encode(text) : text,
    ]),
  );

const { type: _type, ...slice } = sliceAddedFact();
const SLICE_ID = idOf(sliceAddedFact(), CLANKER);
/** A slice's row in its file, with `fields` over its own. */
const sliceLineWith = (author: Text, fields: Readonly<Record<PropertyKey, Text>>, id: Text) =>
  `${head("sliceAdded")}${id},${author},${Object.values({ ...slice, parentSliceId: "", ...fields }).join(",")}\r\n`;

const sliceLine = (author: Text) => sliceLineWith(author, {}, SLICE_ID);

const ONE_SLICE = FACT_TYPES.map((type) => ({ type, count: type === "sliceAdded" ? 1 : 0 }));

describe("a zip's rows read back (slice-003a2d)", () => {
  it("gives each kind's rows by their authors, each its id and author as given, and each kind's count", () => {
    expect(rowsOf(files({ "sliceAdded.csv": sliceLine(CLANKER) }))).toEqual({
      is: "read",
      rows: {
        byAuthor: new Map([
          [
            CLANKER,
            [{ id: idOf(sliceAddedFact(), CLANKER), author: CLANKER, fact: sliceAddedFact() }],
          ],
        ]),
        counts: ONE_SLICE,
      },
      ids: new Map(),
    });
  });
});

describe("a zip's rows that can't be read back (slice-003a2d)", () => {
  it.each([
    [{ "extra.csv": "" }, "extra.csv isn't a kind of dalbo's facts"],
    [{ "sliceAdded.csv": new Uint8Array([0xff]) }, "sliceAdded.csv isn't UTF-8"],
    [
      { "sliceAdded.csv": "id\r\n" },
      `sliceAdded.csv: its columns aren't ${columnsOf("sliceAdded").join(",")}`,
    ],
    [
      { "sliceAdded.csv": sliceLine("") },
      "sliceAdded.csv's row 1 has no author an agent can be, so no store takes it",
    ],
    [
      { "sliceAdded.csv": sliceLine("Not An Agent") },
      "sliceAdded.csv's row 1 has no author an agent can be, so no store takes it",
    ],
    [
      { "sliceAdded.csv": sliceLineWith(CLANKER, {}, "anyid") },
      "sliceAdded.csv's row 1 has no id a fact's can be",
    ],
    [
      { "sliceAdded.csv": sliceLineWith(CLANKER, { sliceId: "nine" }, SLICE_ID) },
      "sliceAdded.csv's row 1 isn't a sliceAdded dalbo writes",
    ],
  ])("refuses %o: %s", (given, why) => {
    expect(rowsOf(files(given))).toEqual({ is: "refused", why });
  });

  it("refuses a zip without a kind's file", () => {
    const all = new Map(files({}));
    all.delete(zipNameSchema.parse("sliceStateSet.csv"));
    expect(rowsOf(all)).toEqual({ is: "refused", why: "it has no sliceStateSet.csv" });
  });
});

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
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);
    const read = await rowsRead(olderFiles(OLD_MESSAGES, { "sliceAdded.csv": sliceLine(CLANKER) }));
    expect(read.ids).toEqual(expected.ids);
    const held = [...read.rows.byAuthor.values()].flat().map(({ id }) => id);
    expect(held.toSorted()).toEqual(
      [...expected.written.map(({ id }) => id), idOf(sliceAddedFact(), CLANKER)].toSorted(),
    );
    const count = (type: FactType<DalboFacts>) =>
      read.rows.counts.find((each) => each.type === type)?.count;
    expect([count("slikRelatesTo"), count("rowLabelled"), count("sliceAdded")]).toEqual([2, 7, 1]);
  });

  it("refuses a row an older dalbo didn't write, naming it, before anything is rewritten", async () => {
    const answer = mustBe(OLD_MESSAGES.at(3), shownWords("answer"));
    const odd = { ...answer, fields: { ...answer.fields, answersSlikId: "nine" } };
    expect(await whyRefused(olderFiles([odd], {}))).toMatch(
      /^slikAnswers\.csv's row 1: not a valid slikAnswers as an older dalbo wrote it/u,
    );
  });

  it("refuses its files as this dalbo's are refused: its kinds' files, each read", async () => {
    expect(await whyRefused(olderFiles([], { "slikAnswers.csv": "id\r\n" }))).toMatch(
      /^slikAnswers\.csv: its columns/u,
    );
  });
});

/** A fake with no store in its folder, the zip given at `ZIP`, Evolu's authors as the zip's. */
const into = (zip: Uint8Array, options: Parameters<typeof workspace>[0]) => {
  const fake = workspace({ seen: NOTHING, authors: [DEVALBO, CLANKER], ...options });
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
    const zip = await zipWith(olderTexts(OLD_MESSAGES), { version: BEFORE });
    const fake = into(zip, { store: "sqlite", known: KNOWN });
    const done = await cli(fake, "facts", "import", "facts.zip");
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
    expect([...fake.rows.sqlite.keys()].toSorted()).toEqual(
      expect.arrayContaining([...ids.values()].toSorted()),
    );
  });

  it("rewrites them the same with a migration after it", async () => {
    const zip = await zipWith(olderTexts(OLD_MESSAGES), { version: BEFORE });
    const { code, printed } = await cli(
      into(zip, { store: "sqlite", known: SINCE }),
      "facts",
      "import",
      "facts.zip",
    );
    expect([code, printed[1]]).toEqual([0, expect.stringMatching(/^dalbo: rewrote 5 rows/u)]);
  });

  it("is refused, IMPORT_OLDER, for a zip from before that", async () => {
    const zip = await zipWith(olderTexts(OLD_MESSAGES), {
      version: mustBe(VERSION_1.at(-1), shownWords("migration")),
    });
    const { code, printed } = await cli(
      into(zip, { known: KNOWN }),
      "facts",
      "import",
      "facts.zip",
    );
    expect([code, printed[0]]).toEqual([2, expect.stringMatching(/^dalbo: IMPORT_OLDER: /u)]);
  });
});

describe("facts import of a zip from slice-012c's version, with a migration after it", () => {
  it("reads its rows as they are, none rewritten, every id kept", async () => {
    const texts = textsOf(await exportedOf([{ fact: sliceAddedFact(), author: CLANKER }]));
    const zip = await zipWith(texts, { version: mustBe(KNOWN.at(-1), shownWords("migration")) });
    const fake = into(zip, { store: "sqlite", known: SINCE });
    const { code, printed } = await cli(fake, "facts", "import", "facts.zip");
    expect([code, printed.at(-1)]).toEqual([0, "dalbo: checked: the store exports as the zip"]);
  });
});

/** A zip whose one row is a rowLabelled on a message, of `fields`. */
const labelledZip = (fields: Parameters<typeof rawRowOf>[1]) => {
  const fact = ANY_FACT.parse({
    ...rawRowOf("rowLabelled", { aboutKind: "slikWritten", ...fields }),
    type: "rowLabelled",
  });
  const row = { id: idOf(fact, CLANKER), author: CLANKER, fact };
  return new Map(kindFilesOf([row]).map(({ name, bytes }) => [name, bytes]));
};

/**
 * A label's `on` and `because` held at import, as at every write (slice-012c, M5, cl-albo1 msg 530;
 * msg 466, B): a row its rules refuse refuses the zip, naming the row, before anything is kept.
 */
describe("a zip's rowLabelled its label's rules refuse (slice-012c, M5)", () => {
  it("refuses a declined with no reason, naming the row", () => {
    const read = rowsOf(labelledZip({ label: "declined", labelledBecause: null }));
    expect(read).toMatchObject({ is: "refused" });
    expect(JSON.stringify(read)).toMatch(/rowLabelled.*declined: it needs a reason/u);
  });

  it("refuses an accepted with a reason, and one put on a row it isn't put on", () => {
    for (const fields of [
      { label: "accepted", labelledBecause: "yes" },
      { label: "accepted", aboutKind: "sliceAdded" },
    ]) {
      expect(rowsOf(labelledZip(fields))).toMatchObject({ is: "refused" });
    }
  });

  it("takes a declined with its reason", () => {
    const read = rowsOf(labelledZip({ label: "declined", labelledBecause: "not mine" }));
    expect(read).toMatchObject({ is: "read" });
  });
});

describe("a zip from before slice-012c's, its rowLabelled its label's rules refuse (slice-012c, M5)", () => {
  it("refuses a declined with no reason, naming the row, before anything is rewritten", async () => {
    const labelled = mustBe(OLD_MESSAGES.at(4), shownWords("label"));
    const declined = { ...labelled, fields: { ...labelled.fields, label: "declined" } };
    expect(await whyRefused(olderFiles([declined], {}))).toMatch(
      /^rowLabelled\.csv's row 1: declined: it needs a reason/u,
    );
  });
});
