import { describe, expect, it } from "vitest";
import type { Words } from "#tests/unit/sliks/words.ts";
import type { z } from "zod";
import type { agentSchema, slikNumberSchema } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { boxFiles } from "#src/sliks/reads/boxes.ts";
import { type Fake, fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { NOTHING } from "#tests/helpers/fakeLayout.ts";
import { countOf, ROOT, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * Every box imported, for every read (slice-012e, Design 0; answers 9 and 15): a `msg-<N>.md` in
 * any agent's box with no row refuses `rx`, `owed`, `receipts`, `poll`, `sliks`, `inbox` and `status`, after the agent's own
 * refusals and before anything is shown or marked.
 */

const BOXES = `${ROOT}/sliks/messages`;

/** Each read, as cl-vk7 runs it for itself. */
const READS: readonly Words[] = [
  ["sliks", "rx", "cl-vk7"],
  ["sliks", "owed", "cl-vk7"],
  ["sliks", "receipts", "cl-vk7"],
  ["poll", "cl-vk7"],
  ["sliks", "--to", "cl-vk7"],
  ["inbox", "--unread"],
  ["status", "--agent", "cl-vk7"],
];

/** The trio, cl-rv1's message to cl-vk7 sent, its page in cl-rv1's box as the records hold it. */
const sentWorld = async (): Promise<Fake> => {
  const fake = await txWorld("trio");
  await tx(fake, "please look", "--to", "cl-vk7", "--author", "cl-rv1");
  fake.files.set(`${BOXES}/by-cl-rv1/msg-1.md`, "please look");
  fake.files.set(`${BOXES}/by-cl-rv1/inbox.md`, "not a message");
  return fake;
};

const refusal = (agent: z.input<typeof agentSchema>, n: z.input<typeof slikNumberSchema>) =>
  `dalbo: BOX_NOT_IMPORTED: ${agent}'s box holds msg-${String(n)}.md, and the store has no row for it\n  its messages are imported first (slice-012f)`;

describe("the reads refuse a box not imported (IMP-01)", () => {
  it.each(READS)("%s %s %s: another agent's box, nothing marked", async (...words) => {
    // Arrange
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/by-cl-albo1/msg-4.md`, "old");
    const before = countOf(fake);

    // Act, Assert
    const told = await cli(fake, ...words);
    expect(told).toStrictEqual({ code: 2, printed: [refusal("cl-albo1", 4)] });
    expect(countOf(fake)).toBe(before);
  });

  it("names the first box by agent in byte order, and its lowest number (F2)", async () => {
    // Arrange
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/by-cl-rp1/msg-2.md`, "old");
    fake.files.set(`${BOXES}/by-cl-albo1/msg-12.md`, "old");
    fake.files.set(`${BOXES}/by-cl-albo1/msg-3.md`, "old");
    fake.files.set(`${BOXES}/by-devalbo/msg-1.md`, "old");

    // Act, Assert
    const told = await cli(fake, "sliks", "owed", "cl-vk7");
    expect(told.printed).toStrictEqual([refusal("cl-albo1", 3)]);
  });

  it("a box of the writer's, past its rows, counts as another's does", async () => {
    // Arrange
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/by-cl-rv1/msg-2.md`, "old");

    // Act, Assert
    const told = await cli(fake, "sliks", "owed", "cl-vk7");
    expect(told.printed).toStrictEqual([refusal("cl-rv1", 2)]);
  });
});

describe("the reads take a box that's no other's to import (IMP-01)", () => {
  it.each(READS)("%s %s %s: every message with its row, taken", async (...words) => {
    // Arrange
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/README.md`, "not a box");
    fake.files.set(`${BOXES}/by-/msg-9.md`, "no agent's box");

    // Act, Assert
    const told = await cli(fake, ...words);
    expect(told.code).toBe(0);
  });

  it("no JSON store: a box is no store's, taken", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    fake.files.set(`${BOXES}/by-cl-albo1/msg-4.md`, "old");

    // Act, Assert
    const told = await cli(fake, "sliks", "owed", "cl-vk7");
    expect(told.code).toBe(0);
  });

  it("after the agent's refusal: another's agent refused, not the box", async () => {
    // Arrange
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/by-cl-albo1/msg-4.md`, "old");

    // Act, Assert
    const told = await cli(fake, "poll", "cl-rv1");
    expect(told.printed[0]).toMatch(/^dalbo: AGENT_NOT_YOU/u);
  });
});

/** The reads that take no lock, so a message can be sent as they run (slice-033, C20). */
const UNLOCKED = READS.filter(([first, second]) => first !== "poll" && second !== "rx");

/** `sentWorld`, cl-rv1's second message sent, its row then its page, as the boxes are first listed. */
const sendingWorld = async (when: "before" | "after") => {
  const fake = await sentWorld();
  const page = `${BOXES}/by-cl-rv1/msg-2.md`;
  const send = async () => {
    if (fake.files.has(page)) return;
    await tx(fake, "and this", "--to", "cl-vk7", "--author", "cl-rv1");
    fake.files.set(page, "and this");
  };
  const list: typeof fake.ctx.files.list = async (folder) => {
    if (folder !== `${BOXES}/by-cl-rv1`) return fake.ctx.files.list(folder);
    if (when === "before") await send();
    const listed = await fake.ctx.files.list(folder);
    await send();
    return listed;
  };
  return { ...fake, ctx: { ...fake.ctx, files: { ...fake.ctx.files, list } } };
};

describe("a message sent while a read runs (slice-033, C20; case 19)", () => {
  it.each(UNLOCKED)("%s %s %s: taken, sent just before its box is listed", async (...words) => {
    // Act, Assert
    const fake = await sendingWorld("before");
    const told = await cli(fake, ...words);
    expect(told.code).toBe(0);
  });

  it.each(UNLOCKED)("%s %s %s: taken, sent just after its box is listed", async (...words) => {
    // Act, Assert
    const fake = await sendingWorld("after");
    const told = await cli(fake, ...words);
    expect(told.code).toBe(0);
  });
});

describe("the boxes of a store that says no folder for them", () => {
  it("are none, where its config can't be read", async () => {
    // Arrange
    const { ctx } = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      seen: { ...NOTHING, config: readConfig("{") },
    });

    // Act
    const files = await boxFiles(ctx, path("/repo"));

    // Assert
    expect(files).toStrictEqual([]);
  });
});
