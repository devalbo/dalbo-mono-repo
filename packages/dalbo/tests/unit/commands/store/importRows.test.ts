import { describe, expect, it } from "vitest";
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
      "slice.csv": head("slice"),
      "sliceUpdate.csv": head("sliceUpdate"),
      "sliceStarted.csv": head("sliceStarted"),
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
  id: string = idOf(sliceAddedFact()),
) =>
  `${head("slice")}${id},${author},${Object.values({ ...slice, parent: "", ...fields }).join(",")}\r\n`;

describe("a zip's rows read back (slice-003a2d)", () => {
  it("gives each kind's rows by their authors, each its id and author as given, and each kind's count", () => {
    expect(rowsOf(files({ "slice.csv": sliceLine(CLANKER) }))).toEqual({
      is: "read",
      rows: {
        byAuthor: new Map([
          [CLANKER, [{ id: idOf(sliceAddedFact()), author: CLANKER, fact: sliceAddedFact() }]],
        ]),
        counts: [
          { type: "slice", count: 1 },
          { type: "sliceUpdate", count: 0 },
          { type: "sliceStarted", count: 0 },
        ],
      },
    });
  });

  it.each([
    [{ "extra.csv": "" }, "extra.csv isn't a kind of dalbo's facts"],
    [{ "slice.csv": new Uint8Array([0xff]) }, "slice.csv isn't UTF-8"],
    [{ "slice.csv": "id\r\n" }, `slice.csv: its columns aren't ${columnsOf("slice").join(",")}`],
    [
      { "slice.csv": sliceLine("") },
      "slice.csv's row 1 has no author an agent can be, so no store takes it",
    ],
    [
      { "slice.csv": sliceLine("Not An Agent") },
      "slice.csv's row 1 has no author an agent can be, so no store takes it",
    ],
    [
      { "slice.csv": sliceLine(CLANKER, {}, "anyid") },
      "slice.csv's row 1 has no id a fact's can be",
    ],
    [
      { "slice.csv": sliceLine(CLANKER, { slice: "nine" }) },
      "slice.csv's row 1 isn't a slice dalbo writes",
    ],
  ])("refuses %o: %s", (given, why) => {
    expect(rowsOf(files(given))).toEqual({ is: "refused", why });
  });

  it("refuses a zip without a kind's file", () => {
    const all = new Map(files());
    all.delete(zipNameSchema.parse("sliceUpdate.csv"));
    expect(rowsOf(all)).toEqual({ is: "refused", why: "it has no sliceUpdate.csv" });
  });
});
