import { describe, expect, it } from "vitest";
import { planSourceSchema } from "dalbo-facts";
import { V1_FACTS } from "#src/facts/v1/schemas.ts";

describe("the slice facts", () => {
  const slice = {
    repo: "dalbo-mono-repo",
    slice: "slice-001",
    name: "promote the minimum from the archive",
    parent: null,
    plan: "docs/dalbo/plans/slice-001-promote-minimum.md",
    at: "2026-12-05T23:10:39.894Z",
  };
  const update = {
    repo: "dalbo-mono-repo",
    slice: "slice-001",
    state: "building",
    owner: "clanker-d-albo-1",
    note: null,
    at: "2026-12-05T23:12:20.614Z",
  };

  it("reads a slice and a change to one, field for field, as the archive's dalbo wrote them", () => {
    // Act, Assert
    expect(V1_FACTS.slice.parse(slice)).toStrictEqual(slice);
    expect(V1_FACTS.sliceUpdate.parse(update)).toStrictEqual(update);
  });

  it("refuses a field it doesn't know, and a state that isn't one", () => {
    // Act, Assert
    expect(V1_FACTS.slice.safeParse({ ...slice, extra: "x" }).success).toBe(false);
    expect(V1_FACTS.sliceUpdate.safeParse({ ...update, state: "done" }).success).toBe(false);
  });
});

describe("a slice's start", () => {
  it("reads a slice's start, and refuses one whose branch or hash isn't one", () => {
    // Arrange
    const started = {
      repo: "dalbo-mono-repo",
      slice: "slice-003",
      branch: "slice-003-some-short-name",
      onto: "main",
      plan: "docs/dalbo/plans/slice-003-some-short-name.md",
      planBlob: "89abcdef0123456789abcdef0123456789abcdef",
      from: "/tmp/plans/some.md",
      at: "2026-12-06T12:00:00.000Z",
    };

    // Act, Assert
    expect(V1_FACTS.sliceStarted.parse(started)).toStrictEqual(started);
    expect(planSourceSchema.safeParse("").success).toBe(false);
    for (const bad of [
      { branch: "-x" },
      { onto: "a..b" },
      { planBlob: "89abcde" },
      { from: "" },
      { extra: "x" },
    ]) {
      expect(V1_FACTS.sliceStarted.safeParse({ ...started, ...bad }).success).toBe(false);
    }
  });
});
