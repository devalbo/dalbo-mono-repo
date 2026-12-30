import { describe, expect, it } from "vitest";
import type { Words } from "#tests/unit/sliks/words.ts";
import { cli } from "#tests/helpers/cli.ts";
import { rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `sliks owed` (slice-012d, Design 3; the contract's answer 15): each direct request seen and still
 * owed, a line each, oldest first, with its response.
 */

const owed = async (...words: Words) => {
  const fake = await txWorld("sqlite", "cl-vk7");
  await tx(fake, "please look", "--to", "cl-vk7", "--author", "cl-rv1");
  await tx(fake, "and this", "--to", "cl-vk7", "--author", "cl-rv1");
  await tx(fake, "and that", "--to", "cl-vk7", "--author", "cl-rv1");
  await rx(fake, "cl-vk7");
  await cli(fake, "label", "cl-rv1/1", "questioned", "--reason", "why so");
  await cli(fake, "label", "cl-rv1/2", "accepted");
  await cli(fake, "label", "cl-rv1/3", "declined", "--reason", "not mine");
  return cli(fake, "sliks", "owed", ...words);
};

describe("sliks owed", () => {
  it("a line a request still owed, oldest first, its response; one declined, none", async () => {
    // Act, Assert
    await expect(owed("cl-vk7")).resolves.toStrictEqual({
      code: 0,
      printed: [
        "  cl-rv1/1 @ Jan 1 00:00:00 UTC: please look; questioned: why so\n  cl-rv1/2 @ Jan 1 00:00:00 UTC: and this; accepted",
      ],
    });
  });

  it("with --self, said first, a blank line before the rest", async () => {
    // Act
    const ran = await owed("--self");

    // Assert
    expect(ran.printed[0]).toBe("--self is cl-vk7, from DALBO_CLANKER");
    expect(ran.printed[1]).toMatch(/^\n {2}cl-rv1\/1 @/u);
  });

  it("another's view: nothing owed", async () => {
    // Act, Assert
    await expect(owed("cl-albo1")).resolves.toStrictEqual({ code: 0, printed: ["nothing owed"] });
  });

  it.each(["owed", "receipts"])("%s refuses no author, as every store read does", async (word) => {
    // Arrange
    const fake = await txWorld("sqlite", "cl-vk7");
    const anonymous = { ...fake, ctx: { ...fake.ctx, env: { ...fake.ctx.env, author: null } } };

    // Act, Assert
    const told = await cli(anonymous, "sliks", word, "cl-vk7");
    expect(told.printed[0]).toMatch(/^dalbo: AUTHOR_REQUIRED/u);
  });

  it("refuses no agent, nothing read", async () => {
    // Act, Assert
    const told = await owed();
    expect(told.printed[0]).toMatch(/^dalbo: AGENT_REQUIRED: sliks owed needs an agent/u);
  });
});
