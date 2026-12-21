import { describe, expect, it } from "vitest";
import { DALBO_RELAY } from "../../../../../src/facts/relayAddress.ts";
import { RELAY } from "../rows/world.ts";
import { EVERY, gateWorld, refusal, reportAt } from "./gateWorld.ts";

/**
 * The gate's refusals before anything is read (slice-012f's answers 4, 37, 57, 58): the author, as the run's; the
 * guard, as the run's; and a store with no `jsonl-fs` part, no report to read.
 */

describe("the gate refused", () => {
  it("CLANKER_REQUIRED: DALBO_CLANKER not set, for a clanker", async () => {
    expect((await refusal(await gateWorld(), "cl-vk7", null))?.code).toBe("CLANKER_REQUIRED");
  });

  it("AGENT_NOT_YOU: DALBO_CLANKER another's", async () => {
    expect((await refusal(await gateWorld(), "cl-vk7", "cl-rv1"))?.code).toBe("AGENT_NOT_YOU");
  });

  it("devalbo's, DALBO_CLANKER not set, isn't refused", async () => {
    expect(await refusal(await gateWorld(), "devalbo", null)).toBeNull();
  });

  it("MIGRATION_STORE_UNSAFE: a relay answering, before any report is read", async () => {
    const refused = await refusal(await gateWorld(EVERY, { relaysAnswering: [RELAY] }));
    expect(refused?.code).toBe("MIGRATION_STORE_UNSAFE");
  });

  it("MIGRATION_GATE_FAILED: a store with no jsonl-fs part", async () => {
    const refused = await refusal(await gateWorld(EVERY, { store: "sqlite" }));
    expect([refused?.code, refused?.words]).toEqual([
      "MIGRATION_GATE_FAILED",
      "the store has no jsonl-fs part, so no report to read\nrun the gate on the store the runs wrote to",
    ]);
  });
});

describe("the gate refused, where it runs and what it probes", () => {
  it("ROOT_NOT_FOUND: run outside the repo", async () => {
    expect(
      (await refusal(await gateWorld(EVERY), "cl-vk7", "cl-vk7", { from: "/elsewhere" }))?.code,
    ).toBe("ROOT_NOT_FOUND");
  });

  it("probes DALBO_RELAY's address when given none", async () => {
    const fake = await gateWorld(EVERY, { relaysAnswering: [DALBO_RELAY] });
    expect((await refusal(fake, "cl-vk7", "cl-vk7", { relay: null }))?.words).toContain(
      DALBO_RELAY,
    );
  });
});

describe("the gate with no run read", () => {
  it("fails every-author-reported for each author with none, no one-commit", async () => {
    const words = (await refusal(await gateWorld(EVERY, { store: "trio" })))?.words ?? "";
    expect(
      EVERY.map((short) =>
        words.includes(`every-author-reported: ${short}: no report at ${reportAt(short)}`),
      ),
    ).toEqual(EVERY.map(() => true));
    expect(words).not.toContain("one-commit");
  });

  it("a report with no run line fails on what it holds, not one-commit", async () => {
    const fake = await gateWorld();
    fake.files.set(reportAt("cl-rv1"), '{"kind":"counted"}\n');
    const words = (await refusal(fake))?.words ?? "";
    expect(words).toContain('every-author-reported: cl-rv1: {"kind":"counted"}');
    expect(words).not.toContain("one-commit");
  });
});
