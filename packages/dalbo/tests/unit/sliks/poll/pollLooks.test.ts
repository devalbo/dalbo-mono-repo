import { describe, expect, it } from "vitest";
import { keptRun } from "#tests/unit/sliks/keptRun.ts";
import type { Words } from "#tests/unit/sliks/words.ts";
import { POLL_LOOKS as pollLooks } from "#src/poll/pollWords.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { cli } from "#tests/helpers/cli.ts";
import { rowsOf, rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `poll` as a look (slice-012d, Design 6 and answer 29): its runs move `receipts`' and `--changed`'s
 * `since`, a `--check` never (POLL-09), `--exit-code`'s 1 a done run that moves it (POLL-07), and
 * words that don't read back no look (POLL-10).
 */

/** The same fake, its rows and files, its clock at `ms`. */
const at = (fake: Fake, ms: ReturnType<Fake["ctx"]["now"]>): Fake => ({
  ...fake,
  ctx: { ...fake.ctx, now: () => ms },
});

const poll = (fake: Fake, ...words: Words) => cli(fake, "poll", ...words);

/** cl-vk7's request to cl-rv1, which cl-rv1 takes in at 1 s; the clock then at 2 s. */
const seenByRv1 = async () => {
  const fake = await txWorld("sqlite", "cl-vk7");
  await tx(fake, "please look", "--to", "cl-rv1");
  await rx(at(fake, 1000), "cl-rv1", "--author", "cl-rv1");
  return at(fake, 2000);
};

const SAW = "  cl-rv1 saw your 1 at Jan 1 00:00:01 UTC";

describe("poll --exit-code's 1 (POLL-07)", () => {
  it("is kept as done, and moves since: the next poll has nothing to do", async () => {
    // Arrange
    const fake = await seenByRv1();

    // Act
    const first = await poll(fake, "cl-vk7", "--exit-code");

    // Assert
    expect(first.code).toBe(1);
    expect(first.printed.join("\n")).toContain(SAW);

    // Act
    const second = await poll(at(fake, 3000), "cl-vk7", "--exit-code");

    // Assert
    expect(second.code).toBe(0);

    // Act
    await tx(at(fake, 4000), "more", "--to", "cl-rv1");
    const polls = rowsOf(fake, "commandRan").filter((row) => row["commandName"] === "poll");

    // Assert
    expect(polls.map((row) => [row["commandOutcome"], row["refusalCode"]])).toStrictEqual([
      ["done", null],
      ["done", null],
    ]);
  });
});

describe("poll --check (POLL-09)", () => {
  it("is no look: the news it showed is shown again", async () => {
    // Arrange
    const fake = await seenByRv1();

    // Act, Assert
    const told = await poll(fake, "cl-vk7", "--check");
    expect(told.printed.join("\n")).toContain(SAW);
    const later = await poll(at(fake, 3000), "cl-vk7");
    expect(later.printed.join("\n")).toContain(SAW);
  });
});

describe("a poll read back as a look", () => {
  it.each([
    ["dalbo poll cl-vk7", "cl-vk7"],
    ["dalbo poll --self --exit-code", "cl-vk7"],
    ["dalbo poll cl-vk7 --check", null],
    ["dalbo poll cl-vk7 --no-such-word", null],
    ["dalbo poll", null],
  ])("%s: %s (POLL-10: words that don't read back, none)", (typed, agent) => {
    // Act, Assert
    expect(pollLooks(keptRun("cl-vk7", "poll", typed))).toBe(agent);
  });
});
