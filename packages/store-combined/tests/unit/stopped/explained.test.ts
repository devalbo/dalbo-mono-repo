import { type DalboFacts, factTypeNameSchema, type HeldStore, JSONL_FS } from "dalbo-facts";
import { idOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { type Note, noteNameSchema, noteSchema } from "dalbo-store-interface";
import { describe, expect, it, vi } from "vitest";
import { devParityStore, type ParityParts } from "dalbo-store-combined";
import { begunAs, notesInMemory, OTHER } from "#tests/helpers/notes.ts";
import { combining, ME, togetherBy, TRIO } from "#tests/helpers/together.ts";
import { goingBy, notedAs, rowBy } from "#tests/helpers/stopped.ts";

/** Which gaps a stopped write's note explains to a read, and which are refused as before it (slice-062g, Design 6 and 7). */

const ROW = rowBy(ME);
const lackedIn = (notIn: HeldStore): Note =>
  noteSchema.parse({ ...goingBy(ME), is: "ended", lacking: [{ row: notedAs(ROW), notIn }] });
const FINISHED = noteSchema.parse({ ...goingBy(ME), is: "finished" });

/** The JSON store alone has the row, and `notes` are what's there. */
const strandedWith = async (found: readonly Note[]) => {
  const notes = notesInMemory({});
  const stores = togetherBy({}, TRIO, { ...combining(), noting: notes.noting });
  await stores.alone[JSONL_FS].keep([ROW]);
  for (const note of found) notes.leave({ is: "note", note });
  return { ...stores, notes };
};

describe("a gap that no note explains", () => {
  it.each<readonly [readonly Note[]]>([
    [[]],
    [[goingBy(OTHER)]],
    [[FINISHED]],
    [[lackedIn("evolu")]],
  ])("is refused, though there are other notes, by a list and by a reading", async (found) => {
    // Arrange
    const { parity } = await strandedWith(found);
    const refused = { name: "StoreParityError", unreadable: [] };

    // Act, Assert
    await expect(parity.list("sliceAdded")).rejects.toMatchObject(refused);
    await expect(parity.readTogether(["sliceAdded"])).rejects.toMatchObject(refused);
  });

  it("is refused where the note can't be read, and the note named, by a list and by a reading", async () => {
    // Arrange
    const { parity, notes } = await strandedWith([]);
    const name = noteNameSchema.parse("20261229t161900-3f9ab2c1");
    notes.leave({ is: "unreadable", name });
    const refused = { name: "StoreParityError", unreadable: [name] };

    // Act, Assert
    await expect(parity.list("sliceAdded")).rejects.toMatchObject(refused);
    await expect(parity.readTogether(["sliceAdded"])).rejects.toMatchObject(refused);
  });

  it("is refused where two stores hold the row as two authors'", async () => {
    // Arrange
    const { parity, alone } = await strandedWith([goingBy(ME)]);
    await alone.sqlite.keep([{ ...ROW, author: OTHER }]);

    // Act, Assert
    await expect(parity.list("sliceAdded")).rejects.toMatchObject({ name: "StoreParityError" });
  });
});

describe("stores with no gap", () => {
  it("have no note looked for, by a list or by a reading", async () => {
    // Arrange
    const { noting } = notesInMemory({});
    const ended = vi.fn<typeof noting.notes.ended>().mockResolvedValue([]);
    const told = { ...combining(), noting: { ...noting, notes: { ...noting.notes, ended } } };
    const { parity } = togetherBy({}, TRIO, told);
    await parity.write([sliceAddedFact({})]);

    // Act
    const listed = await parity.list("sliceAdded");
    const read = await parity.readTogether(["sliceAdded"]);

    // Assert
    expect(read.list("sliceAdded")).toStrictEqual(listed);
    expect(ended).not.toHaveBeenCalled();
  });
});

/** The JSON store's slices listed before the write had them, and its other kinds after. */
const slicesListedBefore = (parts: ParityParts<DalboFacts>): ParityParts<DalboFacts> => {
  const { takenBack: json } = parts;
  if (json === null) throw new Error("no JSON store among them");
  const list: typeof json.list = (type) =>
    type === "sliceAdded" ? Promise.resolve([]) : json.list(type);
  return { ...parts, takenBack: { ...json, list } };
};

describe("two kinds of one stopped write", () => {
  it("are given both, though the gap of one alone was met", async () => {
    // Arrange
    const notes = notesInMemory({});
    const told = { ...combining(), noting: notes.noting };
    const { parts, alone } = togetherBy({}, TRIO, told);
    const facts = [sliceAddedFact({}), stateSetFact({})];
    await alone[JSONL_FS].write(facts);
    const rows = facts.map((fact) => ({
      type: factTypeNameSchema.parse(fact.type),
      id: idOf(fact, ME),
      author: ME,
    }));
    const going = noteSchema.parse({ ...begunAs("two"), is: "going", by: ME, rows, into: TRIO });
    notes.leave({ is: "note", note: going });
    const parity = devParityStore(slicesListedBefore(parts), told);

    // Act
    const read = await parity.readTogether(["sliceAdded", "sliceStateSet"]);

    // Assert
    expect(read.list("sliceAdded")).toHaveLength(1);
    expect(read.list("sliceStateSet")).toHaveLength(1);
  });
});
