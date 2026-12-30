import { type DalboFacts, JSONL_FS } from "dalbo-facts";
import { devParityStore, type ParityParts } from "dalbo-store-combined";
import { describe, expect, it, vi } from "vitest";
import { notesInMemory } from "#tests/helpers/notes.ts";
import {
  fails,
  goingBy,
  NEXT,
  NO_EVOLU,
  PAIR,
  rowBy,
  STOPPED,
  stoppedBy,
} from "#tests/helpers/stopped.ts";
import { combining, ME, togetherBy, trio } from "#tests/helpers/together.ts";

/** What one command's body leaves for what's done after it, on the same stores (slice-062g, Design 4). */

const nothing = (): Promise<void> => Promise.resolve();

describe("a write after a body has ended", () => {
  it.each<readonly [Parameters<typeof String>[0], () => Promise<void>]>([
    ["well", nothing],
    ["by failing", fails],
  ])("%s has what was stopped since finished first", async (_how, body) => {
    // Arrange
    const notes = notesInMemory({});
    const told = { ...combining(), noting: notes.noting };
    const { alone, parity } = togetherBy({}, NO_EVOLU, told);
    await Promise.allSettled([parity.exclusive(body)]);
    await alone[JSONL_FS].keep([rowBy(ME)]);
    notes.leave({ is: "note", note: goingBy(ME) });

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.met).toMatchObject([{ is: "finished" }]);
    await expect(alone.sqlite.list("sliceAdded")).resolves.toHaveLength(2);
  });
});

describe("a body that wrote nothing, whose COMMIT fails", () => {
  it("is held by no store, though the body before it wrote to them all", async () => {
    // Arrange
    const failingCommit = vi.fn<() => boolean>().mockReturnValue(false);
    const { parity } = trio({ failingCommit });
    await parity.exclusive(() => parity.write([STOPPED]));
    failingCommit.mockReturnValue(true);

    // Act
    const second = parity.exclusive(nothing);

    // Assert
    await expect(second).rejects.toMatchObject({ store: "sqlite", heldBy: [] });
  });
});

/** The JSON store's rows as they'd be with no author, asked by their ids. */
const withNoAuthor = (parts: ParityParts<DalboFacts>): ParityParts<DalboFacts> => {
  const { takenBack: json } = parts;
  if (json === null) throw new Error("no JSON store among them");
  const everyRowOf: typeof json.everyRowOf = async (kind, ids) => {
    const rows = await json.everyRowOf(kind, ids);
    return rows.map((row) => ({ ...row, author: null }));
  };
  return { ...parts, takenBack: { ...json, everyRowOf } };
};

describe("a stopped row with no author", () => {
  it("is given to no store, and is said to be lacked", async () => {
    // Arrange
    const { parts, alone, notes } = await stoppedBy(ME, [JSONL_FS], PAIR);
    const parity = devParityStore(withNoAuthor(parts), { ...combining(), noting: notes.noting });

    // Act
    await parity.write([NEXT]);

    // Assert
    await expect(alone.sqlite.list("sliceAdded")).resolves.toHaveLength(1);
    expect(notes.found()).toMatchObject([
      { note: { is: "ended", lacking: [{ row: { author: null }, notIn: "sqlite" }] } },
    ]);
  });
});
