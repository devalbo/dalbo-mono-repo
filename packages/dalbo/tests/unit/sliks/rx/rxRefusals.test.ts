import { describe, expect, it } from "vitest";
import type { Word, Words } from "#tests/unit/sliks/words.ts";
import { cli } from "#tests/helpers/cli.ts";
import { countOf, rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `sliks rx`'s refusals (slice-012d; RX-05, and CLANKER-01 as a unit): no agent, `--self` with no
 * `DALBO_CLANKER`, another's name; each exit 2, nothing marked.
 */

const REFUSED: readonly (readonly [Word, Word | undefined, Words, Word])[] = [
  [
    "neither an agent nor --self",
    "cl-vk7",
    [],
    "dalbo: AGENT_REQUIRED: sliks rx needs an agent: name one, or --self\n  did you mean: dalbo sliks rx --self",
  ],
  [
    "--self with DALBO_CLANKER unset (CLANKER-01)",
    undefined,
    ["--self"],
    "dalbo: CLANKER_REQUIRED: --self needs DALBO_CLANKER, and it isn't set\n  start the session as yourself: DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude",
  ],
  [
    "--self with DALBO_CLANKER not an agent's name (CLANKER-02)",
    "Bob",
    ["--self"],
    "dalbo: AGENT_INVALID: DALBO_CLANKER is Bob, not an agent's name\n  start the session as yourself: DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude",
  ],
  [
    "another's name (RX-05)",
    "cl-vk7",
    ["cl-rv1"],
    "dalbo: AGENT_NOT_YOU: cl-rv1 isn't who's running this: you're cl-vk7\n  did you mean: dalbo sliks rx cl-vk7",
  ],
];

describe("sliks rx refused, nothing marked", () => {
  it.each(REFUSED)("%s", async (_name, clanker, words, said) => {
    // Arrange
    const fake = await txWorld("sqlite", clanker);
    await tx(fake, "hi", "--to", "cl-vk7,cl-rv1", "--author", "cl-albo1");
    const before = countOf(fake);

    // Act, Assert
    await expect(rx(fake, ...words)).resolves.toStrictEqual({ code: 2, printed: [said] });
    expect(countOf(fake)).toBe(before);
  });

  it("--self naming another than the author: said first, then refused", async () => {
    // Arrange
    const fake = await txWorld("sqlite", "cl-rv1");

    // Act, Assert
    await expect(rx(fake, "--self")).resolves.toStrictEqual({
      code: 2,
      printed: [
        "--self is cl-rv1, from DALBO_CLANKER",
        "dalbo: AGENT_NOT_YOU: cl-rv1 isn't who's running this: you're cl-vk7\n  did you mean: dalbo sliks rx cl-vk7",
      ],
    });
  });
});

describe("sliks rx's agent, and its usage", () => {
  it("the runner is the author, never DALBO_CLANKER (answer 23)", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    await tx(fake, "for you", "--to", "devalbo");

    // Act
    const ran = await rx(fake, "devalbo", "--author", "devalbo");

    // Assert
    expect(ran.code).toBe(0);
    expect(ran.printed[0]).toMatch(/^pong: 1 new\n/u);
  });

  it("an agent and --self both: a usage error, exit 2", async () => {
    // Arrange
    const fake = await txWorld("sqlite", "cl-vk7");

    // Act
    const ran = await cli(fake, "sliks", "rx", "cl-vk7", "--self");

    // Assert
    expect(ran.code).toBe(2);
  });
});
