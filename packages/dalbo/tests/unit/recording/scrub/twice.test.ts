import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { COMMANDS } from "#src/cli/commands.ts";
import { commandLineSchema } from "#src/cli/words.ts";
import { scrubLine } from "#src/recording/scrub.ts";

/**
 * A line dalbo reads for itself, scrubbed again (cl-rp1/943): the same as once, or `secrets-scan` would say a line that's
 * been scrubbed has a secret in it. And a relay's value goes from it, however its sign is spaced.
 */

const V = "pl4ce";
const again = (typed: z.input<typeof commandLineSchema>) => {
  const once = scrubLine(commandLineSchema.parse(typed));
  return { once, twice: scrubLine(once) };
};

describe("a line scrubbed twice", () => {
  it.each([
    [`dalbo cmd blk-1 —relay=${V}`],
    [`dalbo cmd blk-1 —relay:${V}`],
    [`dalbo cmd blk-1 —relay = ${V}`],
    [`dalbo cmd blk-1 —relay ${V}`],
    [`dalbo view checks —relay = ${V}`],
    [`dalbo view checks --relay = ${V}`],
    [`dalbo view checks --relay : ${V}`],
    [`dalbo records checkpoint --subject hi —relay : ${V}`],
    [`dalbo slices --relay = ${V}`],
  ])("%s is as it was once, and its value isn't in it", (typed) => {
    // Act
    const { once, twice } = again(typed);

    // Assert
    expect(twice).toBe(once);
    expect(once).not.toContain(V);
  });

  it("is of a command dalbo knows, so it's read as one", () => {
    // Assert
    expect(COMMANDS.length).toBeGreaterThan(0);
    expect(again("dalbo view checks src/a.ts:12").once).toBe("dalbo view checks src/a.ts:12");
  });

  it("keeps the id of a block whose one line is a relay's", () => {
    // Act
    const { twice } = again(`dalbo cmd blk-1 —relay=${V}`);

    // Assert
    expect(twice).toContain("dalbo cmd blk-1 ");
  });
});
