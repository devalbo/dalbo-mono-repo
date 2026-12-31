import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import { answers, valueOf } from "dalbo-version-control/shared-test";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import type { MergedFile } from "#src/imports/importsByName.contract.ts";
import { isReadable, settle } from "#src/imports/settle.ts";
import { mergeByLine } from "./mergeByLine.ts";

/** One file a merge left in conflict, settled where only how its imports are written was between the two (slice-051's contract, `Settle`). */

const PLAY = repoPathSchema.parse("packages/toy/src/game/play.ts");
type Lines = readonly z.input<typeof fileTextSchema>[];
/** A version of the file: where it was in that version, and its lines. */
const versionAt = (path: typeof PLAY, lines: Lines) => ({
  path,
  text: fileTextSchema.parse(`${lines.join("\n")}\n`),
});
const version = (lines: Lines) => versionAt(PLAY, lines);

const BY_DOTS = 'import { seat } from "../lobby/seat.ts";';
const BY_NAME = 'import { seat } from "#src/lobby/seat.ts";';
const ROW_TOO = 'import { row, seat } from "#src/lobby/seat.ts";';
const USED = "export const play = () => seat(1);";

describe("a file in conflict, settled", () => {
  it("keeps the branch's change to a line the script rewrote, and the rewrite", async () => {
    // Arrange
    const base = version([BY_DOTS, USED]);
    const ours = version(['import { row, seat } from "../lobby/seat.ts";', USED]);
    const theirs = version([BY_NAME, USED]);

    // Act
    const merged = await valueOf(settle({ base, ours, theirs }, mergeByLine));

    // Assert
    expect(merged).toStrictEqual({
      is: "settled",
      text: `${ROW_TOO}\n${USED}\n`,
    });
  });

  it("keeps a real change of each side, to two lines", async () => {
    // Arrange
    const base = version([BY_DOTS, USED, "export const most = 4;"]);
    const ours = version([BY_DOTS, USED, "export const most = 5;"]);
    const theirs = version([
      BY_NAME,
      "export const play = () => seat(2);",
      "export const most = 4;",
    ]);

    // Act
    const merged = await valueOf(settle({ base, ours, theirs }, mergeByLine));

    // Assert
    expect(merged).toStrictEqual({
      is: "settled",
      text: `${BY_NAME}\nexport const play = () => seat(2);\nexport const most = 5;\n`,
    });
  });
});

describe("a file the branch moved, settled", () => {
  it("reads each version by the path it had there, so a line main alone changed is main's", async () => {
    // Arrange
    const moved = repoPathSchema.parse("packages/toy/src/game/rounds/play.ts");
    const base = version([BY_DOTS, 'import { deal } from "./deal.ts";', USED]);
    const ours = versionAt(moved, [
      'import { seat } from "../../lobby/seat.ts";',
      'import { deal } from "#src/game/deal.ts";',
      USED,
    ]);
    const theirs = version([ROW_TOO, 'import { deal } from "./deal.ts";', USED]);

    // Act
    const merged = await valueOf(settle({ base, ours, theirs }, mergeByLine));

    // Assert
    expect(merged).toStrictEqual({
      is: "settled",
      text: `${ROW_TOO}\nimport { deal } from "#src/game/deal.ts";\n${USED}\n`,
    });
  });
});

describe("a file with a real conflict", () => {
  it("has that alone marked, its imports by name", async () => {
    // Arrange
    const base = version([BY_DOTS, USED]);
    const ours = version([BY_DOTS, "export const play = () => seat(2);"]);
    const theirs = version([BY_NAME, "export const play = () => seat(3);"]);

    // Act
    const merged = await valueOf(settle({ base, ours, theirs }, mergeByLine));

    // Assert
    expect(merged.is).toBe("still-in-conflict");
    expect(merged.text.split("\n")).toStrictEqual([
      BY_NAME,
      "<<<<<<< ours",
      "export const play = () => seat(2);",
      "=======",
      "export const play = () => seat(3);",
      ">>>>>>> theirs",
      "",
    ]);
  });

  it("is one where the two sides import a name from two places", async () => {
    // Arrange
    const base = version([BY_DOTS, USED]);
    const ours = version(['import { seat } from "../lobby/chair.ts";', USED]);
    const theirs = version(['import { seat } from "#src/lobby/stool.ts";', USED]);

    // Act
    const merged = await valueOf(settle({ base, ours, theirs }, mergeByLine));

    // Assert
    expect(merged.is).toBe("still-in-conflict");
    expect(merged.text).toContain('from "#src/lobby/chair.ts"');
    expect(merged.text).toContain('from "#src/lobby/stool.ts"');
  });
});

describe("what git's own merge is given", () => {
  it("is all three by name, ours, then base, then theirs, and what it says is what's said", async () => {
    // Arrange
    const said: MergedFile = {
      is: "settled",
      text: fileTextSchema.parse("as git merged it\n"),
    };
    const mergeFile = vi.fn<typeof mergeByLine>(() => answers(said));
    const base = version([BY_DOTS, "// base"]);
    const ours = version([BY_DOTS, "// ours"]);
    const theirs = version([BY_DOTS, "// theirs"]);

    // Act
    const merged = await valueOf(settle({ base, ours, theirs }, mergeFile));

    // Assert
    expect(merged).toBe(said);
    expect(mergeFile.mock.calls).toStrictEqual([
      [`${BY_NAME}\n// ours\n`, `${BY_NAME}\n// base\n`, `${BY_NAME}\n// theirs\n`],
    ]);
  });
});

describe("a file with a version that can't be read", () => {
  it("is said not to be, for the command to leave, and that version is merged as it was", async () => {
    // Arrange
    const unread = version([BY_DOTS, "const = ;"]);
    const base = version([BY_DOTS, USED]);

    // Act
    const { text } = await valueOf(
      settle({ base, ours: unread, theirs: base }, (ours) =>
        answers({ is: "settled", text: ours }),
      ),
    );

    // Assert
    expect(isReadable({ base, ours: unread, theirs: base })).toBe(false);
    expect(isReadable({ base, ours: base, theirs: base })).toBe(true);
    expect(text).toBe(unread.text);
  });
});
