import { describe, expect, it } from "vitest";
import { type MovingAsked, renameAskedSchema, renamedReportSchema } from "#src/moving.contract.ts";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedOn } from "#tests/helpers/onMoving.ts";
import { FILE, RENAMED, type RenameCase } from "#tests/helpers/renameCases.ts";

/** slice-064b, Designs 1 to 3: a name changed everywhere it's used, and nowhere else. */

const askedOf = ({ of, name, to }: Pick<RenameCase, "of" | "name" | "to">): MovingAsked =>
  renameAskedSchema.parse({ codemod: "rename", file: FILE, of, name, to, withSchemaKeys: false });

const inOrder = (files: Files) =>
  Object.entries(files).toSorted(([one], [two]) => one.localeCompare(two));

describe("rename", () => {
  it.each(RENAMED)("changes $title", async (given) => {
    // Arrange
    const asked = askedOf(given);
    const expected = inOrder({ ...given.files, ...given.after });

    // Act
    const { after } = await movedOn(given.files, asked);

    // Assert
    expect(inOrder(after)).toStrictEqual(expected);
  });

  it.each(RENAMED)("tells of each file it changed, and of no other: $title", async (given) => {
    // Arrange
    const asked = askedOf(given);

    // Act
    const { answer } = await movedOn(given.files, asked, { saving: "only-says" });

    // Assert
    const { changed, ...said } = renamedReportSchema.parse(answer);
    expect(said).toMatchObject({ asked, saving: "only-says" });
    expect(
      changed.map(({ file }) => file).toSorted((one, two) => one.localeCompare(two)),
    ).toStrictEqual(Object.keys(given.after).toSorted((one, two) => one.localeCompare(two)));
  });

  it("saves nothing without --write, and asks nothing of git or the formatter", async () => {
    // Arrange
    const files: Files = {
      [FILE]: "export const opened = 1;\nexport const more = opened + 1;\n",
    };
    const asked = askedOf({ of: null, name: "opened", to: "openedFor" });

    // Act
    const { after, askedOfGit, formatted } = await movedOn(files, asked, { saving: "only-says" });

    // Assert
    expect(inOrder(after)).toStrictEqual(inOrder(files));
    expect(askedOfGit).toStrictEqual([]);
    expect(formatted).toStrictEqual([]);
  });
});
