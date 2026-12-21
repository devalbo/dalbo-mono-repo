import { describe, expect, it } from "vitest";
import { KINDS } from "../../../../src/facts/kinds/all.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { POLL_LOOKS } from "../../../../src/poll/pollWords.ts";
import type { Fake } from "../../../helpers/fakeContext.ts";
import { cli } from "../../../helpers/cli.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";
import { rowsOf, rx, tx, txWorld } from "../txWorld.ts";

/**
 * `poll` as a look (slice-012d, Design 6 and answer 29): its runs move `receipts`' and `--changed`'s
 * `since`, a `--check` never (POLL-09), `--exit-code`'s 1 a done run that moves it (POLL-07), and
 * words that don't read back no look (POLL-10).
 */

/** The same fake, its rows and files, its clock at `ms`. */
const at = (fake: Fake, ms: number): Fake => ({ ...fake, ctx: { ...fake.ctx, now: () => ms } });

const poll = (fake: Fake, ...words: readonly string[]) => cli(fake, "poll", ...words);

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
    const fake = await seenByRv1();
    const first = await poll(fake, "cl-vk7", "--exit-code");
    expect(first.code).toBe(1);
    expect(first.printed.join("\n")).toContain(SAW);
    const second = await poll(at(fake, 3000), "cl-vk7", "--exit-code");
    expect(second.code).toBe(0);
    await tx(at(fake, 4000), "more", "--to", "cl-rv1");
    const polls = rowsOf(fake, "commandRan").filter((row) => row["commandName"] === "poll");
    expect(polls.map((row) => [row["commandOutcome"], row["refusalCode"]])).toEqual([
      ["done", null],
      ["done", null],
    ]);
  });
});

describe("poll --check (POLL-09)", () => {
  it("is no look: the news it showed is shown again", async () => {
    const fake = await seenByRv1();
    expect((await poll(fake, "cl-vk7", "--check")).printed.join("\n")).toContain(SAW);
    expect((await poll(at(fake, 3000), "cl-vk7")).printed.join("\n")).toContain(SAW);
  });
});

/** A kept `poll` run, typed as `typed`. */
const ran = (typed: string) => ({
  author: agentSchema.parse("cl-vk7"),
  ran: KINDS.commandRan.parse(
    rawRowOf("commandRan", {
      commandName: "poll",
      commandTyped: typed,
      commandOutcome: "done",
      startedAt: "2026-12-21T00:00:00.000Z",
    }),
  ),
});

describe("a poll read back as a look", () => {
  it.each([
    ["dalbo poll cl-vk7", "cl-vk7"],
    ["dalbo poll --self --exit-code", "cl-vk7"],
    ["dalbo poll cl-vk7 --check", null],
    ["dalbo poll cl-vk7 --no-such-word", null],
    ["dalbo poll", null],
  ])("%s: %s (POLL-10: words that don't read back, none)", (typed, agent) => {
    expect(POLL_LOOKS(ran(typed))).toBe(agent);
  });
});
