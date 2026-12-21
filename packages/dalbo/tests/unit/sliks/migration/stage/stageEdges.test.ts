import { describe, expect, it } from "vitest";
import { agentSchema } from "../../../../../src/facts/sliceSchema.ts";
import { NO_REPO_ID } from "../../../../../src/commands/storeAccess.ts";
import { factOfSchema, FACTS } from "../../../../../src/facts/schema.ts";
import {
  type StagedRow,
  stagedRowSchema,
} from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { comparedOfStore } from "../../../../../scripts/migrate-boxes/stage/compare.ts";
import { stagedOrdered } from "../../../../../scripts/migrate-boxes/stage/folder.ts";
import {
  stagedHeld,
  stagedListing,
  stagedOfMade,
} from "../../../../../scripts/migrate-boxes/stage/rows.ts";
import { FOLDER, gateSaid, stageAs, stagedEvery, stagedRowsOf, stageWorld } from "./stageWorld.ts";

/**
 * A staging's edges (answer 68): rows that name a message never staged or held, each a throw, never a guess; a
 * staging refused as a run is where a staged message differs from its file; the gate refused where the store can't be
 * opened; a staging under `TEST_DALBO_STORE_DIR`, its rows' repo id none.
 */

const MESSAGE: StagedRow = stagedRowSchema.parse({
  kind: "message",
  key: { writer: "cl-rv1", number: 1 },
  path: "by-cl-rv1/msg-1.md",
  line: 0,
  atTime: "2026-12-21T09:00:00.000Z",
  text: "the body",
  to: ["cl-vk7"],
});
const SEEN: StagedRow = stagedRowSchema.parse({
  kind: "seen",
  key: { message: { writer: "cl-rv1", number: 1 }, reader: "cl-vk7" },
  path: null,
  line: 0,
  atTime: "2026-12-21T10:00:00.000Z",
});
const FACT = factOfSchema(FACTS);
const ME = agentSchema.parse("cl-vk7");

describe("rows naming a message that has none", () => {
  it("throws reading back a seen whose message was never staged", async () => {
    await expect(stagedHeld([SEEN], NO_REPO_ID)).rejects.toThrow("cl-rv1 msg 1, never staged");
  });

  it("throws comparing a store's seen whose message it doesn't hold", async () => {
    const held = await stagedHeld([MESSAGE, SEEN], NO_REPO_ID);
    const seensAlone = stagedListing({
      ...held,
      rows: held.rows.filter(({ type }) => type === "slikSeen"),
    });
    await expect(comparedOfStore(seensAlone)).rejects.toThrow("which has no message row");
  });

  it("throws staging a made seen of a message with no row, or a made message with no file", async () => {
    const held = await stagedHeld([], NO_REPO_ID);
    const from = { me: ME, paths: new Map(), inbox: null, lines: new Map() };
    // an id a message would have, its row not held
    const [elsewhere] = (await stagedHeld([MESSAGE], NO_REPO_ID)).rows;
    const seen = FACT.parse({
      type: "slikSeen",
      atTime: SEEN.atTime,
      slikId: elsewhere?.id,
      seenByAgent: "cl-vk7",
    });
    await expect(stagedOfMade([seen], held, from)).rejects.toThrow("which has no message row");
    const written = FACT.parse({
      type: "slikWritten",
      repoId: NO_REPO_ID,
      atTime: MESSAGE.atTime,
      writtenByAgent: "cl-vk7",
      slikNumber: 1,
      slikText: "the body",
    });
    await expect(stagedOfMade([written], held, from)).rejects.toThrow(
      "cl-vk7 msg 1 has no file in this run",
    );
  });
});

describe("a made seen with no line", () => {
  it("throws: every seen made is read from a line, devalbo's from none, 0", async () => {
    const held = await stagedHeld([MESSAGE], NO_REPO_ID);
    const [message] = held.rows;
    const from = { me: ME, paths: new Map(), inbox: null, lines: new Map() };
    const seen = FACT.parse({
      type: "slikSeen",
      atTime: SEEN.atTime,
      slikId: message?.id,
      seenByAgent: "cl-vk7",
    });
    await expect(stagedOfMade([seen], held, from)).rejects.toThrow("has no line it was read from");
  });
});

describe("the order of staged rows", () => {
  it("keeps two rows of one key together, as they came", () => {
    expect(stagedOrdered([SEEN, MESSAGE, MESSAGE])).toEqual([MESSAGE, MESSAGE, SEEN]);
  });
});

describe("a staging refused, or under the tests' store folder", () => {
  it("is refused MESSAGE_DIFFERS where a staged message differs from its file", async () => {
    const fake = await stageWorld();
    await stageAs(fake, "cl-rv1");
    const at = `${FOLDER}/cl-rv1.rows.jsonl`;
    fake.files.set(at, (fake.files.get(at) ?? "").replace('"text":"the body"', '"text":"another"'));
    const result = await stageAs(fake, "cl-rv1");
    expect(result.success ? null : result.error.code).toBe("MESSAGE_DIFFERS");
  });

  it("stages under TEST_DALBO_STORE_DIR, no repo asked for its id", async () => {
    const fake = await stageWorld(undefined, { testStoreDir: "/test-store" });
    expect((await stageAs(fake, "cl-rv1")).success).toBe(true);
    expect(stagedRowsOf(fake, "cl-rv1")).toHaveLength(2);
  });

  it("refuses the gate where the store can't be opened, as any read is", async () => {
    const fake = await stageWorld(undefined, { store: "none" });
    await stagedEvery(fake);
    expect(await gateSaid(fake)).toHaveProperty("code");
  });
});
