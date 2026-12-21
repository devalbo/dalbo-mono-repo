import { describe, expect, it } from "vitest";
import { cli } from "../../../helpers/cli.ts";
import type { Fake } from "../../../helpers/fakeContext.ts";
import { countOf, ROOT, tx, txWorld } from "../txWorld.ts";

/**
 * Every box imported, for every read (slice-012e, Design 0; answers 9 and 15): a `msg-<N>.md` in
 * any agent's box with no row refuses `rx`, `owed`, `receipts`, `poll`, `sliks`, `inbox` and `status`, after the agent's own
 * refusals and before anything is shown or marked.
 */

const BOXES = `${ROOT}/sliks/messages`;

/** Each read, as cl-vk7 runs it for itself. */
const READS: readonly (readonly string[])[] = [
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

const refusal = (agent: string, n: number) =>
  `dalbo: BOX_NOT_IMPORTED: ${agent}'s box holds msg-${String(n)}.md, and the store has no row for it\n  its messages are imported first (slice-012f)`;

describe("the reads refuse a box not imported (IMP-01)", () => {
  it.each(READS)("%s %s %s: another agent's box, nothing marked", async (...words) => {
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/by-cl-albo1/msg-4.md`, "old");
    const before = countOf(fake);
    expect(await cli(fake, ...words)).toEqual({ code: 2, printed: [refusal("cl-albo1", 4)] });
    expect(countOf(fake)).toBe(before);
  });

  it("names the first box by agent in byte order, and its lowest number (F2)", async () => {
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/by-cl-rp1/msg-2.md`, "old");
    fake.files.set(`${BOXES}/by-cl-albo1/msg-12.md`, "old");
    fake.files.set(`${BOXES}/by-cl-albo1/msg-3.md`, "old");
    fake.files.set(`${BOXES}/by-devalbo/msg-1.md`, "old");
    expect((await cli(fake, "sliks", "owed", "cl-vk7")).printed).toEqual([refusal("cl-albo1", 3)]);
  });

  it("a box of the writer's, past its rows, counts as another's does", async () => {
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/by-cl-rv1/msg-2.md`, "old");
    expect((await cli(fake, "sliks", "owed", "cl-vk7")).printed).toEqual([refusal("cl-rv1", 2)]);
  });

  it.each(READS)("%s %s %s: every message with its row, taken", async (...words) => {
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/README.md`, "not a box");
    fake.files.set(`${BOXES}/by-/msg-9.md`, "no agent's box");
    expect((await cli(fake, ...words)).code).toBe(0);
  });

  it("no JSON store: a box is no store's, taken", async () => {
    const fake = await txWorld();
    fake.files.set(`${BOXES}/by-cl-albo1/msg-4.md`, "old");
    expect((await cli(fake, "sliks", "owed", "cl-vk7")).code).toBe(0);
  });

  it("after the agent's refusal: another's agent refused, not the box", async () => {
    const fake = await sentWorld();
    fake.files.set(`${BOXES}/by-cl-albo1/msg-4.md`, "old");
    expect((await cli(fake, "poll", "cl-rv1")).printed[0]).toMatch(/^dalbo: AGENT_NOT_YOU/u);
  });
});
