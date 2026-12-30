import { link } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { moveAskedSchema, renameAskedSchema } from "#src/moving.contract.ts";
import { aloneIn } from "#src/run/alone.ts";
import { movingWorkspace } from "#tests/helpers/onMoving.ts";

/** Two real runs begun together in one checkout, kept apart by the real note (slice-064b, Design 11). */

const FROM = "packages/a/src/one.ts";
const FILES = {
  [FROM]: "export const one = 1;\n",
  "packages/a/src/two.ts": "export const two = 2;\n",
};
const MOVE = moveAskedSchema.parse({
  codemod: "move",
  moves: [{ from: FROM, to: "packages/a/src/deep/one.ts" }],
});
const RENAME = renameAskedSchema.parse({
  codemod: "rename",
  file: "packages/a/src/two.ts",
  of: null,
  name: "two",
  to: "second",
  withSchemaKeys: false,
});

describe("two runs begun together", () => {
  it.each([
    { title: "two moves", other: MOVE },
    { title: "a move and a rename", other: RENAME },
  ])("one is done whole, and the other saves nothing: $title", async ({ other }) => {
    // Arrange
    const { root, run } = await movingWorkspace(FILES);
    const how = { alone: aloneIn(root, link) };

    // Act
    const ran = await Promise.all([run(MOVE, how), run(other, how)]);

    // Assert
    const refused = ran.filter(({ formatted }) => formatted.length === 0);
    expect(refused).toHaveLength(1);
    expect(refused[0]).toMatchObject({
      answer: { refused: "another-is-running", running: true },
      askedOfGit: [],
      formatted: [],
    });
    expect(ran.filter(({ formatted }) => formatted.length === 1)).toHaveLength(1);
  });
});
