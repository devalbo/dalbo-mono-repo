import {
  countIn,
  expectPagesRight,
  FIVE,
  opened,
  type Words,
} from "#tests/helpers/across/atOnce.ts";
import { describe, expect, it, vi } from "vitest";
import { factTypeNameSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import type { RealRun } from "#tests/helpers/realDalbo.ts";

/**
 * Real polls at once (slice-033c, Design 8): a poll marks what it showed, and only that, and a message is marked once however many polls
 * have shown it. Two polls may both show one, since each reads with no lock.
 */

// Each case starts some ten dalbos.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const SEEN = factTypeNameSchema.parse("slikSeen");
const POLL: Words = ["poll", "cl-b"];

/** Whose messages none of `polls` had under its `## new`: `## owed` has them all, shown as new or not. */
const neverNew = (polls: readonly Pick<RealRun, "stdout">[]): typeof FIVE => {
  const news = polls.map(({ stdout }) => stdout.split("## owed")[0]).join("");
  return FIVE.filter((by) => !news.includes(`from ${by}`));
};

describe(
  "three polls by one agent at once, of five messages",
  { tags: ["joins:another-dalbo+dalbo"] },
  () => {
    it("mark each message once, and the next poll has none of them new", async () => {
      // Arrange
      const store = await opened();
      await Promise.all(
        FIVE.map((by) => store.run(by, "sliks", "tx", `from ${by}`, "--to", "cl-b")),
      );

      // Act
      const polled = await Promise.all([1, 2, 3].map(() => store.run("cl-b", ...POLL)));
      const marked = await countIn(store.root, SEEN);
      const next = await store.run("cl-b", ...POLL);

      // Assert
      expect(polled.map(({ code }) => code)).toStrictEqual([0, 0, 0]);
      expect(neverNew(polled)).toStrictEqual([]);
      expect(marked).toBe(5);
      expect(next.stdout).toContain("nothing new");
      await expectPagesRight(store);
    });
  },
);

describe("messages sent while polls run", { tags: ["joins:another-dalbo+dalbo"] }, () => {
  it("are each shown by one of the polls or by the next, and marked once", async () => {
    // Arrange
    const store = await opened();

    // Act
    const sending = FIVE.map((by) => store.run(by, "sliks", "tx", `from ${by}`, "--to", "cl-b"));
    const polled = await Promise.all([1, 2, 3].map(() => store.run("cl-b", ...POLL)));
    await Promise.all(sending);
    const last = await store.run("cl-b", ...POLL);
    const marked = await countIn(store.root, SEEN);

    // Assert
    expect(neverNew([...polled, last])).toStrictEqual([]);
    expect(marked).toBe(5);
    await expectPagesRight(store);
  });
});
