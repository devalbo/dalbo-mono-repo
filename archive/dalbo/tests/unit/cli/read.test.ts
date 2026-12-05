import { describe, expect, it } from "vitest";
import { COORD_USAGE } from "../../../src/cli/coord.ts";
import { runCli } from "../../../src/cli/main.ts";
import { coordContext, HERE } from "../../helpers/coord.ts";

/** Runs a command line on a fresh fake; gives its exit code and what it printed. */
const ran = async (line: readonly string[]) => {
  const fake = coordContext();
  const code = await runCli(fake.ctx, line, HERE);
  return { code, printed: fake.printed };
};

describe("reading a command's words", () => {
  it("refuses an option the command doesn't take, by name, then gives the usage", async () => {
    const { code, printed } = await ran(["slice", "set", "slice-001", "--onwer", "c7"]);
    expect(code).toBe(2);
    expect(printed).toEqual(["dalbo: Unexpected option or subcommand: `--onwer`.", COORD_USAGE]);
  });

  it("says an id that begins with a dash goes after --, and reads it there", async () => {
    const dashed = await ran(["release", "--nJfAQB", "--author", "clanker-1"]);
    expect(dashed.code).toBe(2);
    expect(dashed.printed).toEqual([
      'dalbo: Unexpected option or argument: "--nJfAQB".',
      "dalbo: an id that begins with a dash goes after --, as in: -- --nJfAQB",
      COORD_USAGE,
    ]);
    const after = await ran(["release", "--author", "clanker-1", "--", "--nJfAQB"]);
    expect(after.printed.at(-1)).toMatch(/^dalbo: ID_NOT_FOUND: /u);
    const extra = await ran(["release", "--", "--nJfAQB", "extra"]);
    expect(extra.code).toBe(2);
    expect(extra.printed.some((line) => line.includes("goes after --"))).toBe(false);
  });
});
