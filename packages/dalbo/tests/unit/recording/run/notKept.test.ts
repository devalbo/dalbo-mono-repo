import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { pendingText } from "#tests/helpers/locks/pending/pendingText.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { PENDING, pendingIn } from "#tests/unit/recording/pendingRows.ts";

describe("words dalbo can't read (chosen 5 and 6)", () => {
  it("keeps a usage error and a value it can't read by the command named, a word it doesn't know by none", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    await cli(fake, "slices", "--frob");
    await cli(fake, "slices", "--state", "nowhere");
    await cli(fake, "frobnicate");
    await cli(fake, "slice", "frob");

    // Assert
    expect(
      pendingIn(fake).map((row) => [row?.fact.commandName, row?.fact.refusalCode]),
    ).toStrictEqual([
      ["slices", null],
      ["slices", "VALUE_INVALID"],
      [null, null],
      [null, null],
    ]);
  });
});

describe("runs that keep nothing, or can't keep it", () => {
  it("keeps nothing with no author, nor outside a repo", async () => {
    // Arrange
    const unsigned = workspace({ author: undefined });

    // Act
    await cli(unsigned, "slices");

    // Assert
    expect(pendingText(unsigned, PENDING)).toBe("");

    // Arrange
    const outside = workspace({ files: {} });

    // Act
    await cli(outside, "slices");

    // Assert
    expect(pendingText(outside, PENDING)).toBe("");
    expect(outside.printedError).toStrictEqual([]);
  });

  it("says once when the row can't be kept, the exit the command's", async () => {
    // Arrange
    const fake = workspace({ readOnly: ["/home/me/.local/share/dalbo/pending"] });

    // Act, Assert
    const told = await cli(fake, "slices");
    expect(told.code).toBe(0);
    expect(fake.printedError).toStrictEqual([
      expect.stringMatching(
        /^dalbo: this command wasn't recorded: Error: EACCES: permission denied, open '\S+\/0123456789ab\.jsonl\.writing-\S+'$/u,
      ),
    ]);
  });
});
