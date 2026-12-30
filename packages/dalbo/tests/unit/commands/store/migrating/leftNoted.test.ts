import { heldStoreSchema, type OldRow } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { type EndedNote, type EndedNotes, noteSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { leftIn, type LeftRow } from "#src/commands/store/migrating/said/leftIn.ts";
import { leftWords } from "#src/commands/store/migrating/said/leftWords.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";
import { fakeStore } from "#tests/helpers/fakeFolder/storeWords.ts";
import { oldIdOf, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { WHERE } from "./storesBehind.ts";

/** What's said of a row that's left, whose write a note explains (slice-062h, Design 9). */

const { sqlite: SQLITE, evolu: EVOLU } = heldStoreSchema.enum;
type Found = Awaited<ReturnType<EndedNotes["ended"]>>;
const nobody = () => Promise.resolve([]);
const sliceOf = (letter: "N" | "O"): OldRow => ({
  type: "sliceAdded",
  id: oldIdOf(letter),
  author: VK7,
  fields: rawRowOf("sliceAdded", { sliceId: "slice-014" }),
});

/** A write of slices N and O that stopped before Evolu had N, and SQLite O, as whoever looked under the lock left it. */
const noteOfN = (): EndedNote => {
  const row = { type: "sliceAdded", id: oldIdOf("N"), author: VK7 };
  const other = { ...row, id: oldIdOf("O") };
  const note = noteSchema.parse({
    is: "ended",
    format: 1,
    name: "20261230t141900-3f9ab2c1",
    command: "slice add",
    by: VK7,
    at: "2026-12-30T14:19:00.000Z",
    process: 4242,
    dalbo: "fb5da3f1d1239750d10ac333ed9410150c78fbe6",
    rows: [row, other],
    into: [SQLITE, EVOLU],
    lacking: [
      { row, notIn: EVOLU },
      { row: other, notIn: SQLITE },
    ],
  });
  if (note.is !== "ended") throw new Error("the note is of a write that ended");
  return note;
};

/** What's said of slices N and O, left out of Evolu because of `why`, where a note explains N there, and O in SQLite alone. */
const saidOfBoth = async (why: LeftRow["why"]): Promise<ReturnType<typeof leftWords>> => {
  const { ctx } = fakeContext({});
  const { facts } = ctx;
  const whole = facts.writeNotesIn(WHERE.folder);
  const note = noteOfN();
  const found: Found = [
    { is: "unreadable", name: note.name },
    { is: "note", note },
  ];
  const notes = { ...whole.notes, ended: () => Promise.resolve(found) };
  const noted = { ...ctx, facts: { ...facts, writeNotesIn: () => ({ ...whole, notes }) } };
  const keeping = { isThere: () => true, broughtUp: nobody, rewritten: nobody };
  const of = fakeStore(EVOLU, keeping, nobody);
  const left = [sliceOf("N"), sliceOf("O")].map((row) => ({ row, why }));
  const rows = await leftIn({ ctx: noted, where: WHERE }, [{ of, left }]);
  return leftWords(rows);
};

describe("a row that's left, whose write was stopped", () => {
  it("is its author's next write's to finish, and one with no note holds other commands up", async () => {
    // Act
    const said = await saidOfBoth("its-author-isnt-here");

    // Assert
    const copies = "cl-vk7 copies it: pnpm dalbo facts copy --author cl-vk7";
    expect(said).toStrictEqual([
      [
        "sliceAdded slice-014 NNNNNNNN isn't in evolu, and it's cl-vk7's",
        copies,
        "till then cl-vk7's next write finishes it, and other commands go on",
      ],
      [
        "sliceAdded slice-014 OOOOOOOO isn't in evolu, and it's cl-vk7's",
        copies,
        "till then a command that reads rows of its kind is refused",
      ],
    ]);
  });

  it("holds no command up where it's too big, and one with no note does, with no way on", async () => {
    // Act
    const said = await saidOfBoth("too-big");

    // Assert
    const TOO_BIG = "isn't in evolu: it's over the size evolu takes, whoever copies it";
    expect(said).toStrictEqual([
      [`sliceAdded slice-014 NNNNNNNN ${TOO_BIG}`],
      [
        `sliceAdded slice-014 OOOOOOOO ${TOO_BIG}`,
        "a command that reads rows of its kind is refused, and dalbo has no way on for this yet",
      ],
    ]);
  });
});
