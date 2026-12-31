import { describe, expect, it, vi } from "vitest";
import type { ErrorCode } from "#src/commands/result.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type At, LINE, name, records, recordsOver, refused } from "./given.ts";
import type { CheckpointState } from "dalbo-version-control";
import type { ContextCheckpoints } from "#src/commits/checkpoint.contract.ts";

type Checkpoints = ContextCheckpoints["checkpoints"];

/** `records checkpoint` as something else is at work in the same repo (slice-033b, Design 2): another git, or a change since its first look. */

const saidBy = async (at: At) => {
  const told = await cli(at.fake, ...LINE);
  return told.printed.join("\n");
};

describe("a checkpoint with another git at work", () => {
  const DONE = "dalbo: GIT_BUSY: another git is using the records: run this again once it's done.";

  it("at the staging, is refused with nothing staged", async () => {
    // Arrange
    const at = await records();
    await at.git.busy(true);

    // Act, Assert
    await expect(saidBy(at)).resolves.toBe(DONE);
    await expect(at.git.staged()).resolves.toStrictEqual([]);
  });

  it("at the staging, once something is staged, says what still is", async () => {
    // Arrange
    const at = await recordsOver("jsonl-fs", (git) => ({
      stage: async (...given) => {
        await git.stage(...given);
        return { is: "busy", stillStaged: true };
      },
    }));

    // Act, Assert
    await expect(saidBy(at)).resolves.toMatch(
      /^.*done\. Still staged: .*slice\.md.*\. Take them out: git reset$/u,
    );
  });

  it("at the commit, takes out what it staged, or says it's still there", async () => {
    // Arrange
    const free = await recordsOver("jsonl-fs", () => ({
      commit: () => Promise.resolve({ is: "busy" }),
    }));

    // Act, Assert
    await expect(saidBy(free)).resolves.toBe(DONE);
    await expect(free.git.staged()).resolves.toStrictEqual([]);

    // Arrange
    const still = await records();
    await still.git.beforeCommit(() => still.git.busy(true));

    // Act, Assert
    await expect(saidBy(still)).resolves.toMatch(/Still staged: /u);
  });
});

/** Something that came after git was first looked at: what it is, how it's refused, and the state then. */
type Since = readonly [
  what: "the branch" | "a merge" | "a file staged",
  code: ErrorCode,
  since: Partial<CheckpointState>,
];

const SINCE: readonly Since[] = [
  ["the branch", "NOT_ON_RECORDS", { branch: null }],
  ["a merge", "CHECKPOINT_MERGING", { merging: true }],
  ["a file staged", "CHECKPOINT_STAGED", { staged: [name("a.md")] }],
];

describe("git looked at again under the lock", () => {
  it.each(SINCE)("refuses for %s that came since the first look", async (_what, code, since) => {
    // Arrange
    const at = await recordsOver("jsonl-fs", (git) => ({
      state: vi
        .fn<Checkpoints["state"]>(async (top) => {
          const state = await git.state(top);
          return { ...state, ...since };
        })
        .mockImplementationOnce((top) => git.state(top)),
    }));

    // Act
    const { code: exit, printed } = await cli(at.fake, ...LINE);

    // Assert
    expect(exit).toBe(2);
    expect(printed.join("\n")).toMatch(refused(code));
    const staged = await at.git.staged();
    expect([staged, at.fake.json.lock.held.size]).toStrictEqual([[], 0]);
  });
});
