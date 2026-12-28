import { describe, expect, it } from "vitest";
import { filePathSchema, agentSchema, repoIdSchema } from "dalbo-facts";
import { pollFor } from "../../../../src/poll/poll.ts";
import { pendingFileOf, rowsWaiting } from "../../../../src/recording/pending.ts";
import { cli } from "../../../helpers/cli.ts";
import { IN_REPO, READ } from "../../../helpers/sliceCommands.ts";
import { rowsOf, tx, txWorld } from "../../../helpers/across/txWorld.ts";

/**
 * `poll`'s marks (slice-012d, Design 7; POLL-03, a unit case): written once every part is shown,
 * never for a poll stopped on the way, nor for another's agent; and the runs it reads, a write's.
 */

const VK7 = agentSchema.parse("cl-vk7");
const CHECKING = { agent: VK7, check: false };

/** cl-rv1's two messages to cl-vk7. */
const twoSent = async () => {
  const fake = await txWorld();
  await tx(fake, "one", "--to", "cl-vk7", "--author", "cl-rv1");
  await tx(fake, "two", "--to", "cl-vk7", "--author", "cl-rv1");
  return fake;
};

describe("poll stopped while showing (POLL-03)", () => {
  it("marks nothing seen, and the next poll shows them all", async () => {
    const fake = await twoSent();
    const stopped = pollFor(fake.ctx, IN_REPO, READ, CHECKING, () => {
      throw new Error("stopped");
    });
    await expect(stopped).rejects.toThrow("stopped");
    expect(rowsOf(fake, "slikSeen")).toEqual([]);
    expect((await cli(fake, "poll", "cl-vk7")).printed[0]).toMatch(/^## new\npong: 2 new\n/u);
  });
});

describe("a message to two agents", () => {
  it("is marked seen by each as each polls, whichever polled first", async () => {
    // Arrange
    const fake = await txWorld();
    await tx(fake, "one", "--to", "cl-vk7,cl-rp1", "--author", "cl-rv1");

    // Act
    await cli(fake, "poll", "cl-vk7");
    const second = await cli(fake, "poll", "cl-rp1", "--author", "cl-rp1");

    // Assert
    expect(second.printed.join("\n")).toContain("pong: 1 new");
    expect(rowsOf(fake, "slikSeen").map(({ seenByAgent }) => seenByAgent)).toStrictEqual([
      "cl-vk7",
      "cl-rp1",
    ]);
  });
});

describe("nothing new for an agent", () => {
  it("names the last message it saw itself, though another has seen one since", async () => {
    // Arrange
    const fake = await twoSent();
    await cli(fake, "poll", "cl-vk7");
    await tx(fake, "done", "--to", "cl-rv1", "--re", "cl-rv1/1", "--re", "cl-rv1/2");
    await tx(fake, "three", "--to", "cl-rp1", "--author", "cl-rv1");
    await cli(fake, "poll", "cl-rp1", "--author", "cl-rp1");

    // Act
    const again = await cli(fake, "poll", "cl-vk7");

    // Assert
    expect(again.printed.join("\n")).toContain("since cl-rv1/2");
  });
});

describe("poll for an agent not the runner's", () => {
  it("is refused AGENT_NOT_YOU, nothing shown or marked", async () => {
    const fake = await twoSent();
    const asked = { agent: agentSchema.parse("cl-rv1"), check: false };
    const shown: unknown[] = [];
    const result = await pollFor(fake.ctx, IN_REPO, READ, asked, (polled) => {
      shown.push(polled);
    });
    expect(result.success ? null : result.error.code).toBe("AGENT_NOT_YOU");
    expect(shown).toEqual([]);
    expect(rowsOf(fake, "slikSeen")).toEqual([]);
  });
});

describe("the rows waiting, as a write sees them", () => {
  it("those kept and those a drain holds, no other file's", async () => {
    const fake = await txWorld();
    await cli(fake, "slices");
    const repoId = repoIdSchema.parse(rowsOf(fake, "commandRan")[0]?.["repoId"]);
    const file = pendingFileOf(fake.ctx.env, repoId);
    const rows = await rowsWaiting(fake.ctx, file);
    expect(rows).toHaveLength(1);
    const [kept] = [...fake.files.keys()].filter((path) => path.startsWith(`${file}.`));
    const drain = filePathSchema.parse(`${file}.draining-123-a`);
    await fake.ctx.files.rename(filePathSchema.parse(kept), drain);
    fake.files.set(`${file}.other`, fake.files.get(drain) ?? "");
    expect(await rowsWaiting(fake.ctx, file)).toEqual(rows);
  });
});
