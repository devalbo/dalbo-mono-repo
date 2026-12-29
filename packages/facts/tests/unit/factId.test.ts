import { describe, expect, it } from "vitest";
import { canonicalJson, factId, versionOneIdOf, withIds } from "#src/factId.ts";
import { agentSchema } from "#src/sliceSchema.ts";
import { idOf, v1IdOf } from "#shared-test/rows/idOf.ts";
import { sliceAddedFact, stateSetFact } from "#shared-test/rows/sliceFacts.ts";

describe("canonicalJson", () => {
  it("sorts object keys at every depth, and keeps array order", () => {
    // Act, Assert
    expect(canonicalJson({ b: 1, a: { d: [2, 1], c: null } })).toBe(
      '{"a":{"c":null,"d":[2,1]},"b":1}',
    );
  });

  it("sorts keys by their UTF-16 code units, as RFC 8785 does, not by locale", () => {
    // Act, Assert
    expect(canonicalJson({ a: 1, B: 2, é: 3, z: 4 })).toBe('{"B":2,"a":1,"z":4,"é":3}');
  });
});

const AUTHOR = agentSchema.parse("cl-vk7");

describe("factId", () => {
  it("has the author in it: the same words by two authors, or none, are three ids (Design 3)", async () => {
    // Act
    const id = await factId(sliceAddedFact(), AUTHOR);
    const ids = new Set([
      id,
      await factId(sliceAddedFact(), agentSchema.parse("devalbo")),
      await factId(sliceAddedFact(), null),
    ]);

    // Assert
    expect(ids.size).toBe(3);

    // Act, Assert
    expect(await factId(sliceAddedFact(), AUTHOR)).not.toBe(await versionOneIdOf(sliceAddedFact()));
  });

  it("is the same whatever the key order, and differs when anything differs", async () => {
    // Arrange
    const { type, sliceId, ...rest } = sliceAddedFact();

    // Act, Assert
    const id = await factId({ sliceId, ...rest, type }, AUTHOR);
    expect(id).toBe(await factId(sliceAddedFact(), AUTHOR));
    expect(await factId(sliceAddedFact({ sliceName: "another" }), AUTHOR)).not.toBe(
      await factId(sliceAddedFact(), AUTHOR),
    );
  });

  it("is Evolu's id, worked out by Web Crypto, on text beyond ASCII too (the tests' idOf)", async () => {
    // Act, Assert
    for (const fact of [
      sliceAddedFact(),
      sliceAddedFact({ sliceName: 'é, 😀, "quoted"\nover lines, \t and \\' }),
      stateSetFact({ note: "ü".repeat(500) }),
    ]) {
      const id = await factId(fact, AUTHOR);
      expect(id).toBe(idOf(fact, AUTHOR));
      expect(await factId(fact, null)).toBe(idOf(fact, null));
    }
  });
});

describe("withIds", () => {
  it("keys facts by id, by their author, each once, in order", async () => {
    // Act
    const ids = await withIds([sliceAddedFact(), stateSetFact(), sliceAddedFact()], AUTHOR);

    // Assert
    expect([...ids.values()]).toStrictEqual([sliceAddedFact(), stateSetFact()]);
    expect([...ids.keys()]).toStrictEqual([
      idOf(sliceAddedFact(), AUTHOR),
      idOf(stateSetFact(), AUTHOR),
    ]);
  });

  it("makes them version 1's way when given it", async () => {
    // Act
    const ids = await withIds([sliceAddedFact()], AUTHOR, versionOneIdOf);

    // Assert
    expect([...ids.keys()]).toStrictEqual([v1IdOf(sliceAddedFact())]);
  });
});
