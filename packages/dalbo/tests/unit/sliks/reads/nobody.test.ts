import { describe, expect, it } from "vitest";
import { cli } from "../../../helpers/cli.ts";
import { countOf, tx, txWorld } from "../txWorld.ts";

/**
 * `nobody` as a name in the reads (slice-012e, answer 19): it isn't an agent (answer 13), so `sliks --to`, `--from`
 * and `status --agent` refuse it, `VALUE_INVALID`, exit 2, as `--to --self` is; never the notes, nor a zero line.
 */

const NAMED = [
  ["sliks", "--to", "nobody"],
  ["sliks", "--from", "nobody"],
  ["status", "--agent", "nobody"],
] as const;

describe("nobody refused as a name in the reads (answer 19)", () => {
  it.each(NAMED)("%s %s %s: VALUE_INVALID, exit 2, nothing written", async (...words) => {
    const fake = await txWorld();
    await tx(fake, "a note", "--to", "nobody", "--author", "cl-albo1");
    const before = countOf(fake);
    const { code, printed } = await cli(fake, ...words, "--author", "cl-vk7");
    expect({ code, first: printed[0] }).toEqual({
      code: 2,
      first: `dalbo: VALUE_INVALID: ${words[1]}: nobody can't be read as AGENT\n  nobody isn't an agent: name one`,
    });
    expect(countOf(fake)).toBe(before);
  });
});
