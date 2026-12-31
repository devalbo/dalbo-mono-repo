import { describe, expect, it } from "vitest";
import { countOf, tx, txWorld } from "#tests/helpers/across/txWorld.ts";
import { cli } from "#tests/helpers/cli.ts";

/** `dalbo view clankers` and `dalbo status`, one answer under two names (slice-046c, Design 7), run. */

const HEADINGS = "CLANKER  LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT";

/** cl-vk7 has sent cl-rv1 a message about a slice that's planned, and another to devalbo. */
const world = async () => {
  const fake = await txWorld("sqlite");
  await cli(fake, "slice", "add", "--name", "a slice", "--owner", "cl-rp1");
  await cli(fake, "slice", "set", "slice-001", "--state", "planned");
  await tx(fake, "for the record", "--to", "devalbo");
  await tx(fake, "please look", "--to", "cl-rv1", "--about", "slice-001");
  return fake;
};

describe("view clankers, and status", () => {
  it("are the same: whoever has a message unread first, a person never", async () => {
    // Arrange
    const fake = await world();
    const before = countOf(fake);

    // Act
    const view = await cli(fake, "view", "clankers");
    const status = await cli(fake, "status");

    // Assert
    expect(status).toStrictEqual(view);
    expect(view.code).toBe(0);
    expect(view.printed.join("\n").replaceAll(/ +$/gmu, "")).toMatch(
      /^CLANKER .*\ncl-rv1 +never +1 +- +-\ncl-vk7 +never +0 +0 min +slice-001, planned$/u,
    );
    expect(countOf(fake)).toBe(before);
  });

  it("say so with nobody to show, 7 days after the last command", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    const later = { ...fake.ctx, now: () => fake.ctx.now() + 8 * 86_400_000 };

    // Act
    const ran = await cli({ ...fake, ctx: later }, "status");

    // Assert
    expect(ran).toStrictEqual({ code: 0, printed: ["no agents yet"] });
  });
});

describe("a clanker that did nothing for 6 days", () => {
  it("is shown still", async () => {
    // Arrange
    const fake = await world();
    const later = { ...fake.ctx, now: () => fake.ctx.now() + 6 * 86_400_000 };

    // Act
    const { printed } = await cli({ ...fake, ctx: later }, "status");

    // Assert
    expect(printed.join("\n")).toMatch(/^cl-vk7 +never +0 +6 days /mu);
  });
});

describe("status --agent", () => {
  it("is that one's line alone, whoever it is", async () => {
    // Arrange
    const fake = await world();

    // Act
    const told = await cli(fake, "status", "--agent", "devalbo");
    const nobody = await cli(fake, "status", "--agent", "cl-zz9");
    const said = [told.printed, nobody.printed];

    // Assert
    expect(said).toStrictEqual([
      [`${HEADINGS}\ndevalbo  never        1       -                   -`],
      [`${HEADINGS}\ncl-zz9   never        0       -                   -`],
    ]);
  });
});
