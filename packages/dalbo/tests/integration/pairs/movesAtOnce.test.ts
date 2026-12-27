import { dalbo, freshWorkspace } from "#tests/helpers/realDalbo.ts";
import { describe, expect, it, vi } from "vitest";
import { countIn, FIVE, opened, type Words } from "#tests/helpers/across/atOnce.ts";
import { factTypeNameSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";

/**
 * Real dalbos at once, where what one may do turns on what another has just done (slice-033c, V15): each decides by what's there as it writes,
 * and not by what it read before.
 */

// Each case starts some ten dalbos.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const to = (state: Words[number]): Words => ["slice", "set", "slice-001", "--state", state];

describe("a slice landed, and moved back to building by four others at once", () => {
  it("ends landed, since nothing moves from there; and it's moved to building once at most", async () => {
    // Arrange
    const store = await opened();
    await store.run("devalbo", "slice", "add", "--name", "first");
    await store.run("devalbo", ...to("planned"));

    // Act
    const [, ...others] = FIVE;
    const building = others.map((by) => store.run(by, ...to("building")));
    const landed = await store.run("devalbo", ...to("landed-on-main"));
    await Promise.all(building);
    const shown = await store.run("devalbo", "slices");
    const moves = await countIn(store.root, factTypeNameSchema.parse("sliceStateSet"));

    // Assert
    expect(landed).toMatchObject({ code: 0 });
    expect(shown.stdout).toContain("slice-001  landed-on-main");
    expect([2, 3]).toContain(moves);
  });
});

describe("a store set up five times at once", () => {
  it("is one store, which each of the five's rows then goes to", async () => {
    // Arrange
    const workspace = await freshWorkspace();
    const run = (by: Words[number], ...words: Words) =>
      dalbo(workspace, words, { DALBO_AUTHOR: by });

    // Act
    const set = await Promise.all(FIVE.map((by) => run(by, "init", "--store", "sqlite")));
    const added = await Promise.all(FIVE.map((by) => run(by, "slice", "add", "--name", by)));
    const shown = await run("devalbo", "slices");

    // Assert
    expect(set.filter(({ code }) => code === 0).length).toBeGreaterThan(0);
    expect(set.filter(({ stderr }) => stderr !== "")).toStrictEqual([]);
    expect(added.map(({ code }) => code)).toStrictEqual([0, 0, 0, 0, 0]);
    expect(shown.stdout.trimEnd().split("\n")).toHaveLength(5);
  });
});
