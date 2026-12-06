import { describe, expect, it } from "vitest";
import { canonicalJson, factId, withIds } from "../../../src/facts/store.ts";
import { sliceFact, sliceUpdateFact } from "../../helpers/sliceFacts.ts";

describe("canonicalJson", () => {
  it("sorts object keys at every depth, and keeps array order", () => {
    expect(canonicalJson({ b: 1, a: { d: [2, 1], c: null } })).toBe(
      '{"a":{"c":null,"d":[2,1]},"b":1}',
    );
  });
});

describe("factId", () => {
  it("gives the ids the archive's dalbo gave, so its facts can be replayed", () => {
    // slice-001 as devalbo added it on 2026-12-05, and its first `building`: `dalbo facts list`.
    const added = sliceFact({
      name: "promote the minimum from the archive: the workspace's checks, the store (SQLite and Evolu), command parsing, the slice, area, profile and status commands, docs/AGENT_CONDUCT.md and docs/requirements.md",
      plan: null,
    });
    const building = sliceUpdateFact({ owner: null });
    expect([factId(added), factId(building)]).toEqual([
      "3m9drLmV0hdvDuW4vKqxzg",
      "gz5DqODktfbgNnmFDRfTDw",
    ]);
    // And two the archive's own factId gave for these helpers' facts.
    expect([factId(sliceFact()), factId(sliceUpdateFact())]).toEqual([
      "MtHWG-7GbtnFuy2RgEN2Fw",
      "4w4yeF5tX_6HnzNHhqn3ig",
    ]);
  });

  it("is the same whatever the key order, and differs when anything differs", () => {
    const { type, slice, ...rest } = sliceFact();
    expect(factId({ slice, ...rest, type })).toBe(factId(sliceFact()));
    expect(factId(sliceFact({ name: "another" }))).not.toBe(factId(sliceFact()));
  });
});

describe("withIds", () => {
  it("keys facts by id, each once, in order", () => {
    const ids = withIds([sliceFact(), sliceUpdateFact(), sliceFact()]);
    expect([...ids.values()]).toEqual([sliceFact(), sliceUpdateFact()]);
  });
});
