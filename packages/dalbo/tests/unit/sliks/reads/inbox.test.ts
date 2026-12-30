import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { countOf, rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `dalbo inbox --unread` (slice-012e, Design 1; INBOX-01 and INBOX-02 as units): every agent with a
 * message unseen, by name, its count and oldest; a bare `inbox` the parser's usage error.
 */

describe("inbox --unread (INBOX-01)", () => {
  it("a line an agent with messages unseen, by name, its count and oldest", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    await tx(fake, "one", "--to", "cl-rv1,devalbo");
    await tx(fake, "two", "--to", "cl-rv1");
    await tx(fake, "back", "--to", "cl-vk7", "--author", "cl-rv1");
    await rx(fake, "cl-vk7");
    const before = countOf(fake);

    // Act, Assert
    await expect(cli(fake, "inbox", "--unread")).resolves.toStrictEqual({
      code: 0,
      printed: [
        "  cl-rv1: 2 unseen, the oldest cl-vk7/1 @ Jan 1 00:00:00 UTC\n  devalbo: 1 unseen, the oldest cl-vk7/1 @ Jan 1 00:00:00 UTC",
      ],
    });
    expect(countOf(fake)).toBe(before);
  });

  it("none unseen: nothing unseen", async () => {
    // Act, Assert
    const fake = await txWorld("sqlite");
    await expect(cli(fake, "inbox", "--unread")).resolves.toStrictEqual({
      code: 0,
      printed: ["nothing unseen"],
    });
  });
});

describe("a bare inbox (INBOX-02)", () => {
  it("the parser's usage error, naming --unread, exit 2", async () => {
    // Act
    const fake = await txWorld("sqlite");
    const ran = await cli(fake, "inbox");

    // Assert
    expect(ran.code).toBe(2);
    expect(ran.printed[0]?.split("\n")[0]).toBe("dalbo: Required flag `--unread` is missing.");
  });
});
