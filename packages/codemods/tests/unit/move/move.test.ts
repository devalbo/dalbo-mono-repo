import { describe, expect, it } from "vitest";
import { type MovingAsked, moveAskedSchema } from "#src/moving.contract.ts";
import { ACROSS } from "#tests/helpers/acrossCases.ts";
import { type MoveCase, WITHIN } from "#tests/helpers/moveCases.ts";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedOn } from "#tests/helpers/onMoving.ts";

/** slice-064b, Designs 4 and 5: files moved, and every import with them. */

const askedOf = (moves: MoveCase["moves"]): MovingAsked =>
  moveAskedSchema.parse({ codemod: "move", moves });

const inOrder = (files: Files) =>
  Object.entries(files).toSorted(([one], [two]) => one.localeCompare(two));

describe("move, in one package", () => {
  it.each(WITHIN)("takes $title", async ({ moves, files, after: expected }) => {
    // Act
    const { after } = await movedOn(files, askedOf(moves));

    // Assert
    expect(inOrder(after)).toStrictEqual(inOrder(expected));
  });
});

describe("move, to another package", () => {
  it.each(ACROSS)("takes $title", async ({ moves, files, after: expected }) => {
    // Act
    const { after } = await movedOn(files, askedOf(moves));

    // Assert
    expect(inOrder(after)).toStrictEqual(inOrder(expected));
  });
});

describe("move, without --write", () => {
  it.each([...WITHIN, ...ACROSS])("saves nothing, and says it all: $title", async (given) => {
    // Act
    const { after, answer, askedOfGit, formatted } = await movedOn(
      given.files,
      askedOf(given.moves),
      { saving: "only-says" },
    );

    // Assert
    expect(inOrder(after)).toStrictEqual(inOrder(given.files));
    expect([askedOfGit, formatted]).toStrictEqual([[], []]);
    expect(answer).toHaveProperty("moved");
  });
});
