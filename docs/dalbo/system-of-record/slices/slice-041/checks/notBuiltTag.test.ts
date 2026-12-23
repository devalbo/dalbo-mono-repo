import { describe, expect, it } from "vitest";
import { tagFaults } from "../../../src/tags/faults.ts";
import { tagsForVitest } from "../../../src/tags/forVitest.ts";
import { carrying, commandsOf, filesOf } from "../../helpers/tagged.ts";

/** QUAL-01's part in the tags' check (slice-041): `not-built:` is for a scenario alone, one at most, and never skipped. */

const FEATURE = "docs/dalbo/features/a.feature";
const TAG = "not-built:slice-020";
const faultsIn = (files: Parameters<typeof filesOf>[0]) =>
  tagFaults(filesOf(files), commandsOf("next"), []).map(({ file, line, tag }) => ({
    file,
    line,
    tag,
  }));
const onScenario = (...tags: readonly string[]) => ({
  [FEATURE]: [carrying("feature", 1, []), carrying("scenario", 3, tags, [1])],
});

describe("not-built:", () => {
  it("is right on a scenario, beside its others", () => {
    expect(faultsIn(onScenario(TAG, "slice:039", "test-id:QUAL-02"))).toEqual([]);
  });

  it.each(["not-built:020", "not-built:", "not-built:item-101", "not-built:next"])(
    "names a slice: %s doesn't",
    (tag) => {
      expect(faultsIn(onScenario(tag))).toEqual([{ file: FEATURE, line: 3, tag }]);
    },
  );

  it("is one at most", () => {
    const other = "not-built:slice-002c";
    expect(faultsIn(onScenario(TAG, other))).toEqual([{ file: FEATURE, line: 3, tag: other }]);
  });

  it.each([
    ["an it", `it("a", { tags: ["${TAG}"] }, () => {});`],
    ["a describe", `describe("a", { tags: ["${TAG}"] }, () => { it("b", () => {}); });`],
  ])("is refused on %s, which has no Then", (_name, text) => {
    for (const kind of ["unit", "integration", "seams", "property"]) {
      const file = `packages/a/tests/${kind}/a.test.ts`;
      expect(faultsIn({ [file]: text })).toEqual([{ file, line: 1, tag: TAG }]);
    }
  });

  it.each(["check", "daily"] as const)("is known to Vitest and never skipped, in a %s", (run) => {
    const listed = tagsForVitest(filesOf(onScenario(TAG, "blocked-by:slice-002e")).values(), run);
    expect(listed.find(({ name }) => name === TAG)).toBeDefined();
    expect(listed.find(({ name }) => name === TAG)?.skip ?? false).toBe(false);
    expect(listed.find(({ name }) => name === "blocked-by:slice-002e")?.skip).toBe(true);
  });
});
