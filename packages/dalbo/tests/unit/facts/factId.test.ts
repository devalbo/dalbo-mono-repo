import { describe, expect, it } from "vitest";
import { canonicalJson, factId, withIds } from "../../../src/facts/factId.ts";
import { idOf } from "../../helpers/idOf.ts";
import { sliceAddedFact, stateSetFact } from "../../helpers/sliceFacts.ts";

describe("canonicalJson", () => {
  it("sorts object keys at every depth, and keeps array order", () => {
    expect(canonicalJson({ b: 1, a: { d: [2, 1], c: null } })).toBe(
      '{"a":{"c":null,"d":[2,1]},"b":1}',
    );
  });

  it("sorts keys by their UTF-16 code units, as RFC 8785 does, not by locale", () => {
    expect(canonicalJson({ a: 1, B: 2, é: 3, z: 4 })).toBe('{"B":2,"a":1,"z":4,"é":3}');
  });
});

describe("factId", () => {
  it("gives the ids the archive's dalbo gave, so its facts can be replayed", async () => {
    // slice-001 as devalbo added it on 2026-12-05, and its first `building`: `dalbo facts list`.
    const added = sliceAddedFact({
      name: "promote the minimum from the archive: the workspace's checks, the store (SQLite and Evolu), command parsing, the slice, area, profile and status commands, docs/AGENT_CONDUCT.md and docs/requirements.md",
      plan: null,
    });
    const building = sliceUpdateFact({ owner: null });
    expect([await factId(added), await factId(building)]).toEqual([
      "3m9drLmV0hdvDuW4vKqxzg",
      "gz5DqODktfbgNnmFDRfTDw",
    ]);
    // And two the archive's own factId gave for these helpers' facts.
    expect([await factId(sliceAddedFact()), await factId(stateSetFact())]).toEqual([
      "MtHWG-7GbtnFuy2RgEN2Fw",
      "4w4yeF5tX_6HnzNHhqn3ig",
    ]);
  });

  it("is the same whatever the key order, and differs when anything differs", async () => {
    const { type, slice, ...rest } = sliceAddedFact();
    expect(await factId({ slice, ...rest, type })).toBe(await factId(sliceAddedFact()));
    expect(await factId(sliceAddedFact({ sliceName: "another" }))).not.toBe(await factId(sliceAddedFact()));
  });

  it("is Evolu's id, worked out by Web Crypto, on text beyond ASCII too (the tests' idOf)", async () => {
    for (const fact of [
      sliceAddedFact(),
      sliceAddedFact({ sliceName: 'é, 😀, "quoted"\nover lines, \t and \\' }),
      sliceUpdateFact({ note: "ü".repeat(500) }),
    ]) {
      expect(await factId(fact)).toBe(idOf(fact));
    }
  });
});

describe("withIds", () => {
  it("keys facts by id, each once, in order", async () => {
    const ids = await withIds([sliceAddedFact(), stateSetFact(), sliceAddedFact()]);
    expect([...ids.values()]).toEqual([sliceAddedFact(), stateSetFact()]);
  });
});
