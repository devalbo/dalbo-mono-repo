import { describe, expect, it } from "vitest";
import { canonicalJson, factId, versionOneIdOf, withIds } from "../../../src/facts/factId.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { idOf, v1IdOf } from "../../helpers/idOf.ts";
import { sliceAddedFact, stateSetFact } from "../../helpers/sliceFacts.ts";
import { v1SliceFact, v1SliceUpdateFact } from "../../helpers/v1Facts.ts";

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

const AUTHOR = agentSchema.parse("cl-vk7");

describe("versionOneIdOf", () => {
  it("gives the ids the archive's dalbo gave, so version 1's facts are read as they were", async () => {
    // slice-001 as devalbo added it on 2026-12-05, and its first `building`: `dalbo facts list`.
    const added = v1SliceFact({
      name: "promote the minimum from the archive: the workspace's checks, the store (SQLite and Evolu), command parsing, the slice, area, profile and status commands, docs/AGENT_CONDUCT.md and docs/requirements.md",
      plan: null,
    });
    const building = v1SliceUpdateFact({ owner: null });
    expect([await versionOneIdOf(added), await versionOneIdOf(building)]).toEqual([
      "3m9drLmV0hdvDuW4vKqxzg",
      "gz5DqODktfbgNnmFDRfTDw",
    ]);
    // And two the archive's own factId gave for these helpers' facts.
    expect([
      await versionOneIdOf(v1SliceFact()),
      await versionOneIdOf(v1SliceUpdateFact()),
    ]).toEqual(["MtHWG-7GbtnFuy2RgEN2Fw", "4w4yeF5tX_6HnzNHhqn3ig"]);
    expect(await versionOneIdOf(v1SliceFact())).toBe(v1IdOf(v1SliceFact()));
  });
});

describe("factId", () => {
  it("has the author in it: the same words by two authors, or none, are three ids (Design 3)", async () => {
    const ids = new Set([
      await factId(sliceAddedFact(), AUTHOR),
      await factId(sliceAddedFact(), agentSchema.parse("devalbo")),
      await factId(sliceAddedFact(), null),
    ]);
    expect(ids.size).toBe(3);
    expect(await factId(sliceAddedFact(), AUTHOR)).not.toBe(
      await versionOneIdOf(sliceAddedFact()),
    );
  });

  it("is the same whatever the key order, and differs when anything differs", async () => {
    const { type, sliceId, ...rest } = sliceAddedFact();
    expect(await factId({ sliceId, ...rest, type }, AUTHOR)).toBe(
      await factId(sliceAddedFact(), AUTHOR),
    );
    expect(await factId(sliceAddedFact({ sliceName: "another" }), AUTHOR)).not.toBe(
      await factId(sliceAddedFact(), AUTHOR),
    );
  });

  it("is Evolu's id, worked out by Web Crypto, on text beyond ASCII too (the tests' idOf)", async () => {
    for (const fact of [
      sliceAddedFact(),
      sliceAddedFact({ sliceName: 'é, 😀, "quoted"\nover lines, \t and \\' }),
      stateSetFact({ note: "ü".repeat(500) }),
    ]) {
      expect(await factId(fact, AUTHOR)).toBe(idOf(fact, AUTHOR));
      expect(await factId(fact, null)).toBe(idOf(fact, null));
    }
  });
});

describe("withIds", () => {
  it("keys facts by id, by their author, each once, in order", async () => {
    const ids = await withIds([sliceAddedFact(), stateSetFact(), sliceAddedFact()], AUTHOR);
    expect([...ids.values()]).toEqual([sliceAddedFact(), stateSetFact()]);
    expect([...ids.keys()]).toEqual([idOf(sliceAddedFact(), AUTHOR), idOf(stateSetFact(), AUTHOR)]);
  });

  it("makes them version 1's way when given it", async () => {
    const ids = await withIds([v1SliceFact()], AUTHOR, versionOneIdOf);
    expect([...ids.keys()]).toEqual([v1IdOf(v1SliceFact())]);
  });
});
