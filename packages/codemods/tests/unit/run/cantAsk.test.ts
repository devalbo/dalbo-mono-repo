import { repoPathSchema } from "dalbo-limits";
import { answers, failsBy } from "dalbo-version-control/shared-test";
import { describe, expect, it, vi } from "vitest";
import { moveAskedSchema, type MovingAround, renameAskedSchema } from "#src/moving.contract.ts";
import { movedOn, type MovingHow } from "#tests/helpers/onMoving.ts";
import type { Text } from "#src/sweeps/code.ts";

/** `move` and `rename` where git can't say something: it's refused in git's words, and nothing's changed (slice-057o). */

const [FROM, TO] = ["packages/a/src/one.ts", "packages/a/src/two.ts"];
const ONE = "export const one = 1;\n";
const MOVE = moveAskedSchema.parse({ codemod: "move", moves: [{ from: FROM, to: TO }] });
const RENAME = renameAskedSchema.parse({
  codemod: "rename",
  file: FROM,
  of: null,
  name: "one",
  to: "first",
  withSchemaKeys: false,
});
const broke = () => failsBy("it broke");
const THERE = [repoPathSchema.parse(FROM)];
/** It says which files there are the first time, and can't the second. */
const onlyOnce = () => vi.fn<MovingAround["files"]>(broke).mockReturnValueOnce(answers(THERE));

type Row = readonly [
  what: Text,
  asked: typeof MOVE | typeof RENAME,
  git: Required<MovingHow>["git"],
];
const ROWS: readonly Row[] = [
  ["move, which files there are", MOVE, { files: broke }],
  ["move, which files there are, the second time", MOVE, { files: onlyOnce() }],
  ["move, what's committed", MOVE, { notCommitted: broke }],
  ["rename, which files there are", RENAME, { files: broke }],
  ["rename, what's committed", RENAME, { notCommitted: broke }],
];

describe("a move or a rename that git can't answer", () => {
  it.each(ROWS)("is refused in its words, and changes nothing: %s", async (_what, asked, git) => {
    // Act
    const { answer, after, formatted } = await movedOn({ [FROM]: ONE }, asked, { git });

    // Assert
    expect(answer).toStrictEqual({ refused: "cant-ask", said: "it broke" });
    expect(after).toStrictEqual({ [FROM]: ONE });
    expect(formatted).toStrictEqual([]);
  });

  it("is refused so where it can't say whether it keeps the file in the way", async () => {
    // Arrange
    const files = { [FROM]: ONE, [TO]: "export const there = 0;\n" };

    // Act
    const { answer, after } = await movedOn(files, MOVE, { git: { keeps: broke } });

    // Assert
    expect(answer).toStrictEqual({ refused: "cant-ask", said: "it broke" });
    expect(after).toStrictEqual(files);
  });
});
