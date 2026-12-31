import { describe, expect, it } from "vitest";
import { countOf, rowsOf, rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `sliks rx` (slice-012d, Design 2; RX-01, RX-02 and RX-04 as units): new messages whole, oldest
 * first, a `respond:` line under each request still owed, then the ones shown marked seen.
 */

const RESPOND =
  '  respond: dalbo label cl-rv1/1 accepted | declined --reason "<why>" | questioned [--reason "<why>"]';

/** cl-rv1's request to cl-vk7, its note to it, and a message to cl-albo1. */
const sent = async (...world: Parameters<typeof txWorld>) => {
  const fake = await txWorld(...world);
  await tx(fake, "please look\n\nat this", "--to", "cl-vk7", "--author", "cl-rv1");
  await tx(fake, "fyi", "--to", "cl-vk7", "--for-the-record", "--author", "cl-rv1");
  await tx(fake, "to albo", "--to", "cl-albo1", "--author", "cl-rv1");
  return fake;
};

const SHOWN = [
  "pong: 2 new",
  "🦋 cl-rv1 → cl-vk7 @ Jan 1 00:00:00 UTC [msg 1]: please look",
  "",
  "at this",
  "",
  "## To",
  "",
  "- 🐠 cl-vk7: not seen",
  RESPOND,
  "",
  "🦋 cl-rv1 → cl-vk7 @ Jan 1 00:00:00 UTC [msg 2]: fyi",
  "",
  "## To",
  "",
  "- 🐠 cl-vk7: not seen",
  "",
  "respond to each request, do what they ask, send on what follows",
].join("\n");

describe("sliks rx, new messages shown then marked (RX-01, RX-02)", () => {
  it.each<Parameters<typeof txWorld>[0]>(["sqlite", "trio"])(
    "on %s: the agent's own, oldest first, a respond: line under the request alone",
    async (store) => {
      // Arrange
      const fake = await sent(store);

      // Act, Assert
      await expect(rx(fake, "cl-vk7")).resolves.toStrictEqual({ code: 0, printed: [SHOWN] });
    },
  );

  it("marks each shown seen, by id, as the agent: none of another's", async () => {
    // Arrange
    const fake = await sent("sqlite");

    // Act
    await rx(fake, "cl-vk7");

    // Assert
    const ids = [...fake.rows.sqlite.entries()]
      .filter(([, { fact }]) => fact.type === "slikWritten")
      .map(([id]) => id);
    expect(rowsOf(fake, "slikSeen")).toStrictEqual([
      expect.objectContaining({ slikId: ids[0], seenByAgent: "cl-vk7" }),
      expect.objectContaining({ slikId: ids[1], seenByAgent: "cl-vk7" }),
    ]);
  });

  it("with --self, says first who it is, a blank line before the rest", async () => {
    // Arrange
    const fake = await sent("sqlite", "cl-vk7");

    // Act, Assert
    await expect(rx(fake, "--self")).resolves.toStrictEqual({
      code: 0,
      printed: ["--self is cl-vk7, from DALBO_CLANKER", `\n${SHOWN}`],
    });
  });
});

describe("sliks rx, nothing new (RX-04)", () => {
  it("run again: pong: nothing new, nothing more marked", async () => {
    // Arrange
    const fake = await sent("sqlite");
    await rx(fake, "cl-vk7");
    const before = countOf(fake);

    // Act, Assert
    await expect(rx(fake, "cl-vk7")).resolves.toStrictEqual({
      code: 0,
      printed: ["pong: nothing new"],
    });
    expect(countOf(fake)).toBe(before);
  });

  it("a request answered before it's seen: shown, with no respond: line", async () => {
    // Arrange
    const fake = await sent("sqlite");
    await tx(fake, "done already", "--to", "cl-rv1", "--re", "cl-rv1/1");

    // Act
    const told = await rx(fake, "cl-vk7");
    const printed = told.printed.join("\n");

    // Assert
    expect(printed).toContain("[msg 1]: please look");
    expect(printed).not.toContain("respond: dalbo label");
  });
});
