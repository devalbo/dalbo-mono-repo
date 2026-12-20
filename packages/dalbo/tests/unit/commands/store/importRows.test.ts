import { describe, expect, it } from "vitest";
import { FACT_TYPES } from "../../../../src/commands/factsCopy.ts";
import { columnsOf } from "../../../../src/commands/store/export.ts";
import { olderRowsOf, rowsOf } from "../../../../src/commands/store/importRows.ts";
import { type OldRow, rewriteOld } from "../../../../src/facts/migrating/rewrite.ts";
import { type ZipName, zipNameSchema } from "../../../../src/facts/export/zip.ts";
import { type DalboFacts, type FactType } from "../../../../src/facts/schema.ts";
import { olderTexts } from "../../../helpers/exportZips.ts";
import { idOf } from "../../../helpers/idOf.ts";
import { OLD_MESSAGES, REWRITER } from "../../../helpers/kindRowsFilled.ts";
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
      ids: new Map(),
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

/** A zip's files as the dalbo before slice-012c exported them, holding `rows` and `more`. */
const olderFiles = (rows: readonly OldRow[], more: Readonly<Record<string, string>> = {}) =>
  new Map(
    Object.entries(olderTexts(rows, more)).map(([name, text]) => [
      zipNameSchema.parse(name),
      new TextEncoder().encode(text),
    ]),
  );

/** Why an older zip's files are refused; thrown when they're read. */
const whyRefused = async (given: ReturnType<typeof olderFiles>): Promise<string> => {
  const read = await olderRowsOf(given, REWRITER);
  if (read.is === "read") throw new Error("read, not refused");
  return read.why;
};

describe("a zip from the version before slice-012c's, its rows rewritten (R8; round 7, 24)", () => {
  it("rewrites its old rows as facts migrate does, every other row kept as it was", async () => {
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);
    const read = await olderRowsOf(
      olderFiles(OLD_MESSAGES, { "sliceAdded.csv": sliceLine(CLANKER) }),
      REWRITER,
    );
    if (read.is !== "read") throw new Error(read.why);
    expect(read.ids).toEqual(expected.ids);
    const held = [...read.rows.byAuthor.values()].flat().map(({ id }) => id);
    expect(held.toSorted()).toEqual(
      [...expected.written.map(({ id }) => id), idOf(sliceAddedFact(), CLANKER)].toSorted(),
    );
    const count = (type: string) => read.rows.counts.find((each) => each.type === type)?.count;
    expect([count("slikRelatesTo"), count("rowLabelled"), count("sliceAdded")]).toEqual([2, 7, 1]);
  });

  it("refuses a row an older dalbo didn't write, naming it, before anything is rewritten", async () => {
    const [, , , answer] = OLD_MESSAGES;
    if (answer === undefined) throw new Error("the answer");
    const odd = { ...answer, fields: { ...answer.fields, answersSlikId: "nine" } };
    expect(await whyRefused(olderFiles([odd]))).toMatch(
      /^slikAnswers\.csv's row 1: not a valid slikAnswers as an older dalbo wrote it/u,
    );
  });

  it("refuses its files as this dalbo's are refused: its kinds' files, each read", async () => {
    expect(await whyRefused(olderFiles([], { "slikAnswers.csv": "id\r\n" }))).toMatch(
      /^slikAnswers\.csv: its columns/u,
    );
  });
});
