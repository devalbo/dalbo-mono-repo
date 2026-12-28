import { describe, expect, it } from "vitest";
import { cli } from "../../../helpers/cli.ts";
import { tx, txWorld } from "../../../helpers/across/txWorld.ts";

/**
 * `--self` must be the run's author (slice-012d, the contract's answer 27): `owed` and `receipts`
 * refuse it, `AGENT_NOT_YOU`, said back first; a name for another's view stays allowed.
 */

describe("--self naming another than the author (answer 27)", () => {
  it.each(["owed", "receipts"])("sliks %s: said first, then refused", async (word) => {
    const fake = await txWorld("sqlite", "cl-rv1");
    expect(await cli(fake, "sliks", word, "--self")).toEqual({
      code: 2,
      printed: [
        "--self is cl-rv1, from DALBO_CLANKER",
        `dalbo: AGENT_NOT_YOU: cl-rv1 isn't who's running this: you're cl-vk7\n  did you mean: dalbo sliks ${word} cl-vk7`,
      ],
    });
  });

  it("a refused receipts moves no since: the news is there after", async () => {
    const fake = await txWorld("sqlite", "cl-rv1");
    await tx(fake, "hi", "--to", "cl-vk7", "--author", "cl-rv1");
    await cli(fake, "sliks", "rx", "cl-vk7");
    await cli(fake, "sliks", "receipts", "--self");
    const later = { ...fake, ctx: { ...fake.ctx, now: () => 1000 } };
    const ran = await cli(later, "sliks", "receipts", "cl-rv1", "--author", "cl-rv1");
    expect(ran.printed[0]).toMatch(/^ {2}cl-vk7 saw your 1/u);
  });

  it.each(["owed", "receipts"])("sliks %s: another's name is its view", async (word) => {
    const fake = await txWorld("sqlite", "cl-vk7");
    expect((await cli(fake, "sliks", word, "cl-rv1")).code).toBe(0);
  });
});
