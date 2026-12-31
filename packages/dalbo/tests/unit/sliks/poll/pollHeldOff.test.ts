import { agentSchema, FACTS, factIdSchema, factOfSchema } from "dalbo-facts";
import { idOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { pollFor } from "#src/poll/poll.ts";
import { rowsOf, tx, txWorld } from "#tests/helpers/across/txWorld.ts";
import { cli } from "#tests/helpers/cli.ts";
import { lockHadTimes } from "#tests/helpers/locks/lockHadTimes.ts";
import { IN_REPO, READ } from "#tests/helpers/sliceCommands.ts";

/** `poll` and `sliks rx`, and the store's lock: had only to mark, and what's said where it can't be (slice-033c, Designs 7 to 10). */

const VK7 = agentSchema.parse("cl-vk7");
const POLLING = { agent: VK7, check: false };

/** cl-vk7's world, with messages from cl-rv1 it hasn't seen. */
const unseen = async (...texts: readonly ("one" | "two")[]) => {
  const world = await txWorld("sqlite");
  for (const text of texts) await tx(world, text, "--to", "cl-vk7", "--author", "cl-rv1");
  return world;
};

describe("messages shown, and the lock then another dalbo's", () => {
  it("says they were shown and aren't marked, exits 2, and the next poll shows them", async () => {
    // Arrange
    const world = await unseen("one", "two");
    const { fake } = lockHadTimes(world, 1);

    // Act
    const { code, printed } = await cli(fake, "poll", "cl-vk7");
    const next = await cli(world, "poll", "cl-vk7");

    // Assert
    expect(code).toBe(2);
    expect(printed[0]).toMatch(/^## new\npong: 2 new\n/u);
    expect(printed.slice(1)).toStrictEqual([
      [
        "dalbo: STORE_LOCKED: another dalbo has been using the store at /stores/one for 10 s",
        "  who had it: a dalbo that left no note",
        "  the 2 messages above were shown and aren't marked seen: act on them, and don't poll again for them",
        "  the next poll shows them again",
      ].join("\n"),
    ]);
    expect(next.printed[0]).toMatch(/^## new\npong: 2 new\n/u);
  });

  it("says so of one, for sliks rx, and marks nothing", async () => {
    // Arrange
    const world = await unseen("one");
    const { fake } = lockHadTimes(world, 0);

    // Act
    const { code, printed } = await cli(fake, "sliks", "rx", "cl-vk7");

    // Assert
    expect(code).toBe(2);
    expect(printed.at(-1)).toContain(
      "the 1 message above was shown and isn't marked seen: act on it, and don't poll again for it\n  the next poll shows it again",
    );
    expect(rowsOf(world, "slikSeen")).toStrictEqual([]);
  });
});

describe("the lock another dalbo's before anything's shown", () => {
  it("is said as for any command", async () => {
    // Arrange
    const seen = await unseen("one");
    const { fake } = lockHadTimes(seen, 0);

    // Act
    const { code, printed } = await cli(fake, "poll", "cl-vk7");

    // Assert
    expect(code).toBe(2);
    expect(printed).toStrictEqual([
      "dalbo: STORE_LOCKED: another dalbo has been using the store at /stores/one for more than 10 s\n  who had it: a dalbo that left no note\n  run this again once it's done",
    ]);
  });
});

/** Each poll with nothing to mark: what's been sent, and how it's typed. */
type Nothing = readonly ["with none new" | "with --check", readonly "one"[], readonly Typed[]];
type Typed = "poll" | "cl-vk7" | "--check";
const NOTHING_TO_MARK: readonly Nothing[] = [
  ["with none new", [], ["poll", "cl-vk7"]],
  ["with --check", ["one"], ["poll", "cl-vk7", "--check"]],
];

describe("a poll with nothing to mark", () => {
  it.each(NOTHING_TO_MARK)(
    "%s, has the lock once, for a write under way to end, and writes nothing",
    async (_name, sent, words) => {
      // Arrange
      const world = await unseen(...sent);
      const { fake, asked } = lockHadTimes(world, 1);
      const before = world.rows.sqlite.size;

      // Act
      const { code } = await cli(fake, ...words);

      // Assert
      expect(code).toBe(0);
      expect(asked).toHaveBeenCalledTimes(1);
      expect(world.rows.sqlite.size).toBe(before);
    },
  );
});

describe("what changed while a poll showed its messages", () => {
  it("a message that's gone isn't marked, and nor is one another poll has marked since", async () => {
    // Arrange
    const world = await unseen("one", "two");
    const [one, two] = [...world.rows.sqlite]
      .filter(([, { fact }]) => fact.type === "slikWritten")
      .map(([id]) => id);
    const seen = factOfSchema(FACTS).parse({
      type: "slikSeen",
      atTime: "2026-12-27T17:00:00.000Z",
      slikId: two,
      seenByAgent: VK7,
    });

    // Act
    const done = await pollFor(world.ctx, IN_REPO, READ, POLLING, () => {
      world.rows.sqlite.delete(factIdSchema.parse(one));
      world.rows.sqlite.set(idOf(seen, "cl-vk7"), { fact: seen, author: VK7 });
    });

    // Assert
    expect(done).toMatchObject({ success: true, data: { signed: null } });
    expect(rowsOf(world, "slikSeen")).toHaveLength(1);
  });
});
