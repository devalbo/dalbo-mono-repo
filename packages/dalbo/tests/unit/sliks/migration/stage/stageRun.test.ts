import { describe, expect, it } from "vitest";
import { RELAY, rowsOf } from "../rows/world.ts";
import { FOLDER, ROOT, stageAs, stagedRowsOf, stageWorld } from "./stageWorld.ts";

/**
 * A staged run (slice-012f, answers 68, 70): the rows it would write in `<folder>/<author>.rows.jsonl`, one a line in
 * key's order, no fact id; its report beside them; nothing in the store, no relay probed. What's there is the
 * folder's staged rows, so a target not staged yet waits, and the author's next staging writes it.
 */

const lines = async (fake: Awaited<ReturnType<typeof stageWorld>>, author: string) => {
  const result = await stageAs(fake, author);
  if (!result.success) throw new Error(`refused ${result.error.code}`);
  return result.data;
};

describe("a staged run (S1)", () => {
  it("stages its messages, each with whom it's to, keyed by writer and number, no id", async () => {
    const fake = await stageWorld();
    await lines(fake, "cl-rv1");
    expect(stagedRowsOf(fake, "cl-rv1")).toEqual([
      {
        kind: "message",
        key: { writer: "cl-rv1", number: 1 },
        path: "docs/dalbo/system-of-record/sliks/messages/by-cl-rv1/msg-1.md",
        line: 0,
        atTime: "2026-12-21T09:00:00.000Z",
        text: "the body",
        to: ["cl-vk7"],
      },
      expect.objectContaining({ key: { writer: "cl-rv1", number: 2 }, to: ["cl-vk7", "devalbo"] }),
    ]);
  });

  it("writes nothing to the store, and its report goes beside its rows, not the JSON root", async () => {
    const fake = await stageWorld();
    await lines(fake, "cl-rv1");
    expect(rowsOf(fake, "slikWritten")).toEqual([]);
    expect(fake.files.has(`${FOLDER}/cl-rv1.jsonl`)).toBe(true);
    expect(fake.files.has(`${FOLDER}/cl-rv1.md`)).toBe(true);
    expect(fake.files.has(`${ROOT}/sliks/migration/cl-rv1.jsonl`)).toBe(false);
  });

  it("probes no relay: a live one refuses a store's run, never a staging", async () => {
    const fake = await stageWorld(undefined, { relaysAnswering: [RELAY] });
    expect((await stageAs(fake, "cl-rv1", null)).success).toBe(false);
    expect((await stageAs(fake, "cl-rv1")).success).toBe(true);
  });

  it("is refused as a run is, before anything is staged: the author", async () => {
    const fake = await stageWorld();
    const unset = await stageAs(fake, "cl-rv1", FOLDER, null);
    expect(unset.success ? null : unset.error.code).toBe("CLANKER_REQUIRED");
    expect(fake.files.has(`${FOLDER}/cl-rv1.rows.jsonl`)).toBe(false);
  });
});

describe("the run order over a folder (S2)", () => {
  it("waits on a target not staged yet, staging no relation or seen of it", async () => {
    const fake = await stageWorld();
    const report = await lines(fake, "cl-vk7");
    expect(report.filter(({ kind }) => kind === "waiting")).toHaveLength(2);
    expect(stagedRowsOf(fake, "cl-vk7").map(({ kind }) => kind)).toEqual(["message"]);
  });

  it("stages them at the author's next staging, after the target's, in key's order, the seen from its line", async () => {
    const fake = await stageWorld();
    await lines(fake, "cl-vk7");
    await lines(fake, "cl-rv1");
    const again = await lines(fake, "cl-vk7");
    expect(again.filter(({ kind }) => kind === "waiting")).toEqual([]);
    const staged = stagedRowsOf(fake, "cl-vk7");
    expect(staged.map(({ kind }) => kind)).toEqual(["message", "relation", "seen"]);
    expect(staged[1]).toMatchObject({
      key: {
        message: { writer: "cl-vk7", number: 1 },
        relation: "re",
        target: { writer: "cl-rv1", number: 1 },
      },
      path: "docs/dalbo/system-of-record/sliks/messages/by-cl-vk7/msg-1.md",
      line: 0,
    });
    expect(staged[2]).toMatchObject({
      key: { message: { writer: "cl-rv1", number: 1 }, reader: "cl-vk7" },
      path: "docs/dalbo/system-of-record/sliks/messages/by-cl-vk7/inbox.md",
      line: 3,
      atTime: "2026-12-21T10:06:00.000Z",
    });
  });
});

describe("devalbo's staging, and one with nothing new", () => {
  it("stages devalbo's reads with no path, line 0, at the run's time", async () => {
    const fake = await stageWorld();
    await lines(fake, "cl-rv1");
    await lines(fake, "devalbo");
    expect(stagedRowsOf(fake, "devalbo")).toEqual([
      {
        kind: "seen",
        key: { message: { writer: "cl-rv1", number: 2 }, reader: "devalbo" },
        path: null,
        line: 0,
        atTime: new Date(fake.ctx.now()).toISOString(),
      },
    ]);
  });

  it("stages nothing more where all is staged: the file as it was", async () => {
    const fake = await stageWorld();
    await lines(fake, "cl-rv1");
    const before = fake.files.get(`${FOLDER}/cl-rv1.rows.jsonl`);
    const again = await lines(fake, "cl-rv1");
    expect(fake.files.get(`${FOLDER}/cl-rv1.rows.jsonl`)).toBe(before);
    expect(again.find(({ kind }) => kind === "counts")).toMatchObject({ written: 0 });
  });
});
