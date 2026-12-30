import { describe, expect, it } from "vitest";
import { ANY_FACT } from "#src/commands/copying/held.ts";
import { FACT_TYPES } from "dalbo-facts";
import { columnsOf, kindFilesOf } from "#src/commands/store/export.ts";
import { rawRowOf, idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { rowsOf } from "#src/commands/store/importRows.ts";
import { type ZipName, zipNameSchema } from "#src/facts/export/zip.ts";
import { CLANKER } from "#tests/helpers/sliceCommands.ts";
import {
  type Text,
  head,
  SLICE_ID,
  sliceLineWith,
  sliceLine,
} from "#tests/unit/commands/store/importing/rowFiles.ts";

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

const ONE_SLICE = FACT_TYPES.map((type) => ({ type, count: type === "sliceAdded" ? 1 : 0 }));

describe("a zip's rows read back (slice-003a2d)", () => {
  it("gives each kind's rows by their authors, each its id and author as given, and each kind's count", () => {
    // Act, Assert
    expect(rowsOf(files({ "sliceAdded.csv": sliceLine(CLANKER) }))).toStrictEqual({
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
    // Act, Assert
    expect(rowsOf(files(given))).toStrictEqual({ is: "refused", why });
  });

  it("refuses a zip without a kind's file", () => {
    // Arrange
    const all = new Map(files({}));
    all.delete(zipNameSchema.parse("sliceStateSet.csv"));

    // Act, Assert
    expect(rowsOf(all)).toStrictEqual({ is: "refused", why: "it has no sliceStateSet.csv" });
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
    // Act
    const read = rowsOf(labelledZip({ label: "declined", labelledBecause: null }));

    // Assert
    expect(read).toMatchObject({ is: "refused" });
    expect(JSON.stringify(read)).toMatch(/rowLabelled.*declined: it needs a reason/u);
  });

  it("refuses an accepted with a reason, and one put on a row it isn't put on", () => {
    // Act, Assert
    for (const fields of [
      { label: "accepted", labelledBecause: "yes" },
      { label: "accepted", aboutKind: "sliceAdded" },
    ]) {
      expect(rowsOf(labelledZip(fields))).toMatchObject({ is: "refused" });
    }
  });

  it("takes a declined with its reason", () => {
    // Act
    const read = rowsOf(labelledZip({ label: "declined", labelledBecause: "not mine" }));

    // Assert
    expect(read).toMatchObject({ is: "read" });
  });
});
