import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { pendingText } from "#tests/helpers/locks/pending/pendingText.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { PENDING, pendingIn } from "#tests/unit/recording/pendingRows.ts";

describe("words dalbo can't read (chosen 5 and 6)", () => {
  it("keeps a usage error and a value it can't read by the command named, a word it doesn't know by none", async () => {
    const fake = workspace();
    await cli(fake, "slices", "--frob");
    await cli(fake, "slices", "--state", "nowhere");
    await cli(fake, "frobnicate");
    await cli(fake, "slice", "frob");
    expect(pendingIn(fake).map((row) => [row?.fact.commandName, row?.fact.refusalCode])).toEqual([
      ["slices", null],
      ["slices", "VALUE_INVALID"],
      [null, null],
      [null, null],
    ]);
  });
});

describe("runs that keep nothing, or can't keep it", () => {
  it("keeps nothing with no author, nor outside a repo", async () => {
    const unsigned = workspace({ author: undefined });
    await cli(unsigned, "slices");
    expect(pendingText(unsigned, PENDING)).toBe("");
    const outside = workspace({ files: {} });
    await cli(outside, "slices");
    expect(pendingText(outside, PENDING)).toBe("");
    expect(outside.printedError).toEqual([]);
  });

  it("says once when the row can't be kept, the exit the command's", async () => {
    const fake = workspace({ readOnly: ["/home/me/.local/share/dalbo/pending"] });
    expect((await cli(fake, "slices")).code).toBe(0);
    expect(fake.printedError).toEqual([
      expect.stringMatching(
        /^dalbo: this command wasn't recorded: Error: EACCES: permission denied, open '\S+\/0123456789ab\.jsonl\.writing-\S+'$/u,
      ),
    ]);
  });
});
