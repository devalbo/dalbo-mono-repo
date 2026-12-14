import { describe, expect, it } from "vitest";
import { FACT_TYPES } from "../../../../src/commands/factsCopy.ts";
import { columnsOf } from "../../../../src/commands/store/export.ts";
import { rowsOf } from "../../../../src/commands/store/importRows.ts";
import { type ZipName, zipNameSchema } from "../../../../src/facts/export/zip.ts";
import type { FactType, DalboFacts } from "../../../../src/facts/schema.ts";
import { idOf } from "../../../helpers/idOf.ts";
import { CLANKER } from "../../../helpers/sliceCommands.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";

const head = (type: FactType<DalboFacts>) => `${columnsOf(type).join(",")}\r\n`;

/** A zip's kinds' files, each empty but for what's given. */
const files = (
  texts: Readonly<Record<string, string | Uint8Array>> = {},
): ReadonlyMap<ZipName, Uint8Array> =>
  new Map(
    Object.entries({
      ...Object.fromEntries(FACT_TYPES.map((type) => [`${type}.csv`, head(type)])),
      ...texts,
    }).map(([name, text]) => [
      zipNameSchema.parse(name),
      typeof text === "string" ? new TextEncoder().encode(text) : text,
    ]),
  );

const { type: _type, ...slice } = sliceAddedFact();
const sliceLine = (
  author: string,
  fields: Partial<Record<string, string>> = {},
  id: string = idOf(sliceAddedFact(), CLANKER),
) =>
  `${head("sliceAdded")}${id},${author},${Object.values({ ...slice, parentSliceId: "", ...fields }).join(",")}\r\n`;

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
        counts: FACT_TYPES.map((type) => ({ type, count: type === "sliceAdded" ? 1 : 0 })),
      },
    });
  });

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
      { "sliceAdded.csv": sliceLine(CLANKER, {}, "anyid") },
      "sliceAdded.csv's row 1 has no id a fact's can be",
    ],
    [
      { "sliceAdded.csv": sliceLine(CLANKER, { sliceId: "nine" }) },
      "sliceAdded.csv's row 1 isn't a sliceAdded dalbo writes",
    ],
  ])("refuses %o: %s", (given, why) => {
    expect(rowsOf(files(given))).toEqual({ is: "refused", why });
  });

  it("refuses a zip without a kind's file", () => {
    const all = new Map(files());
    all.delete(zipNameSchema.parse("sliceStateSet.csv"));
    expect(rowsOf(all)).toEqual({ is: "refused", why: "it has no sliceStateSet.csv" });
  });
});
