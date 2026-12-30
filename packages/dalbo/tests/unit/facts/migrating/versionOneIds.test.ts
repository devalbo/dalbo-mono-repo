import { describe, expect, it } from "vitest";
import { versionOneIdOf } from "dalbo-facts";
import { v1IdOf } from "dalbo-facts/shared-test";
import { v1SliceFact, v1SliceUpdateFact } from "#tests/helpers/older/v1Facts.ts";

/** A version-1 fact's id, on facts made by version 1's own schemas. */

describe("versionOneIdOf", () => {
  it("gives the ids the archive's dalbo gave, so version 1's facts are read as they were", async () => {
    // Arrange
    // slice-001 as devalbo added it on 2026-12-05, and its first `building`: `dalbo facts list`.
    const added = v1SliceFact({
      name: "promote the minimum from the archive: the workspace's checks, the store (SQLite and Evolu), command parsing, the slice, area, profile and status commands, docs/AGENT_CONDUCT.md and docs/requirements.md",
      plan: null,
    });
    const building = v1SliceUpdateFact({ owner: null });

    // Act, Assert
    const oldId = await versionOneIdOf(added);
    const versionOneId = await versionOneIdOf(building);
    expect([oldId, versionOneId]).toStrictEqual([
      "3m9drLmV0hdvDuW4vKqxzg",
      "gz5DqODktfbgNnmFDRfTDw",
    ]);
    // And two the archive's own factId gave for these helpers' facts.
    const sliceId = await versionOneIdOf(v1SliceFact());
    const updateId = await versionOneIdOf(v1SliceUpdateFact());
    expect([sliceId, updateId]).toStrictEqual(["MtHWG-7GbtnFuy2RgEN2Fw", "4w4yeF5tX_6HnzNHhqn3ig"]);
    const again = await versionOneIdOf(v1SliceFact());
    expect(again).toBe(v1IdOf(v1SliceFact()));
  });
});
