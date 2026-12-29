import { parseSync } from "@optique/core";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { COMMANDS } from "#src/cli/commands.ts";
import type { cliWordSchema } from "#src/cli/words.ts";
import { RELAY, scrubbed, words } from "./given.ts";

/**
 * A relay's value after an option dalbo didn't read as one, in the commands that take any number of plain words: Optique takes
 * `—relay` and what follows for two of them, so the line counts as read (cl-ops1/1349, found by `DALBO_SEED=4448`).
 */

const V = "pl4ce";
type Typed = z.input<typeof cliWordSchema>;

/** What's typed, and what's kept of it. */
interface Kept {
  readonly typed: readonly Typed[];
  readonly kept: readonly Typed[];
}
const ENDS: readonly Kept[] = [
  { typed: ["—relay", V], kept: ["—relay", RELAY] },
  { typed: ["–relay", V], kept: ["–relay", RELAY] },
  { typed: [`—relay=${V}`], kept: [`—relay=${RELAY}`] },
  { typed: [`—relay:${V}`], kept: [`—relay:${RELAY}`] },
  { typed: ["--", "--relay", V], kept: ["--", "--relay", RELAY] },
  { typed: ["--", `--relay=${V}`], kept: ["--", `--relay=${RELAY}`] },
  { typed: ["--", `--relay:${V}`], kept: ["--", `--relay:${RELAY}`] },
];
const STARTS: readonly (readonly Typed[])[] = [
  ["view", "checks", "x"],
  ["records", "checkpoint", "--subject", "hi", "docs"],
];
const CASES = STARTS.flatMap((start) => ENDS.map((end) => ({ start, ...end })));

/** The line scrubbed as dalbo reads it, and whether it could. */
const asRead = (typed: readonly Typed[]) => {
  const command = COMMANDS.find(({ name }) => typed.join(" ").startsWith(`${name} `));
  if (command === undefined) throw new Error(`dalbo has no ${typed.join(" ")}`);
  const named = command.name.split(" ").length;
  const read = parseSync(command.options, words(...typed).slice(named)).success;
  return { read, kept: scrubbed({ named, options: command.options.usage, read }, ...typed) };
};

describe("a relay's value, in a command that takes any number of plain words", () => {
  it.each(CASES)("isn't kept: $start $typed", ({ start, typed, kept }) => {
    // Arrange
    const line = [...start, ...typed];

    // Act
    const once = asRead(line);
    const twice = asRead(once.kept);

    // Assert
    expect(once).toStrictEqual({ read: true, kept: [...start, ...kept] });
    expect(twice.kept).toStrictEqual(once.kept);
  });

  it("stays as it was put, among cmd's lines too, scrubbed again", () => {
    // Arrange
    const line = ["cmd", "blk-1", "dalbo slices", `—relay=${V}`, `—relay:${V}`];

    // Act
    const once = asRead(line);
    const twice = asRead(once.kept);

    // Assert
    expect(once.kept).toStrictEqual([...line.slice(0, 3), `—relay=${RELAY}`, `—relay:${RELAY}`]);
    expect(twice.kept).toStrictEqual(once.kept);
  });

  it("is all that's put: the word after it, and one withheld before with no kind said, are as they were", () => {
    // Arrange
    const line = ["view", "checks", `—relay=${V}`, "docs", "—relay=<withheld>"];

    // Act
    const { kept } = asRead(line);

    // Assert
    expect(kept).toStrictEqual(["view", "checks", `—relay=${RELAY}`, "docs", "—relay=<withheld>"]);
  });

  it("leaves a plain word after an option that isn't withheld, and one with a colon in it", () => {
    // Arrange
    const line = ["view", "checks", "—owner", "devalbo", "docs:x"];

    // Act
    const { kept } = asRead(line);

    // Assert
    expect(kept).toStrictEqual(line);
  });
});
