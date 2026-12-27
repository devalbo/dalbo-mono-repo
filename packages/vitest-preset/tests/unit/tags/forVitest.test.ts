import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { tagsForVitest, testRunOf } from "../../../src/tags/forVitest.ts";
import { packageRootSchema, settingsOf, TAG_GROUPS, tagsOfFeatures } from "../../../src/index.ts";
import { tempFolder } from "../../../src/inTests/tempFolders.ts";
import { FEATURE, filesOf, parseTo } from "../../helpers/tagged.ts";

/** What Vitest is told of the tags, by which run it is (slice-031f, TAG-05). */

const tagging = (...tags: readonly unknown[]) =>
  `it("a", { tags: ${JSON.stringify(tags)} }, () => {});`;
const STOPPED = ["blocked-by:slice-002e", "test-phase:by-hand"];
const DAILY = ["test-phase:daily+", "test-type:stress"];
const RUN = ["slice:012d", "test-phase:check+", "test-type:unit"];

afterEach(() => {
  vi.unstubAllEnvs();
});

/** The open groups' alone, and what's wrong: the closed ones' are always there. */
const CLOSED = /^(?:test-type|test-phase|flaky|store-setup):/u;
const others = (tags: ReturnType<typeof tagsForVitest>) =>
  tags.filter(({ name }) => !CLOSED.test(name));

describe("a run's list of tags", () => {
  it("has every value of the four closed groups, with no file at all", () => {
    // Act
    const listed = tagsForVitest([], "check");

    // Assert
    const every = (["test-type", "test-phase", "flaky", "store-setup"] as const).flatMap((group) =>
      TAG_GROUPS[group].options.map((value: unknown) => `${group}:${String(value)}`),
    );
    expect(listed.map(({ name }) => name)).toEqual(every.toSorted());
    expect(listed.filter(({ skip }) => skip === true).map(({ name }) => name)).toEqual([
      "test-phase:by-hand",
      "test-phase:daily+",
      "test-type:stress",
    ]);
  });

  it.each(["check", "whole", "daily"] as const)("says what's skipped, in a %s", (run) => {
    // Arrange
    const files = filesOf({ "a.ts": tagging(...STOPPED, ...DAILY, ...RUN) });
    const skipped = run === "daily" ? STOPPED : [...STOPPED, ...DAILY];
    const named = new Set([...STOPPED, ...DAILY, ...RUN]);

    // Act, Assert
    expect(tagsForVitest(files.values(), run).filter(({ name }) => named.has(name))).toEqual(
      [...STOPPED, ...DAILY, ...RUN]
        .toSorted()
        .map((name) => (skipped.includes(name) ? { name, skip: true } : { name })),
    );
  });

  it("has a wrong tag once, but one Vitest would stop on, and passes over a broken file", () => {
    // Arrange
    const files = filesOf({
      "a.ts": tagging("TX-02", "sliks tx", "slice:*", "a&b", "and", "Or", "not"),
      "b.ts": tagging("TX-02"),
      "c.ts": "const a = ;",
    });

    // Act, Assert
    expect(others(tagsForVitest(files.values(), "check"))).toEqual([{ name: "TX-02" }]);
  });
});

describe("which run it is", () => {
  it("is a check where nothing says", () => {
    // Arrange
    const { DALBO_TEST_RUN: _set, ...rest } = process.env;
    vi.stubGlobal("process", { ...process, env: rest });

    // Act, Assert
    expect(testRunOf()).toBe("check");
    vi.unstubAllGlobals();
  });

  it("is what DALBO_TEST_RUN says, a check where it isn't set, and nothing else", () => {
    // Arrange
    vi.stubEnv("DALBO_TEST_RUN", "");

    // Act, Assert
    expect(testRunOf()).toBe("check");

    // Arrange
    vi.stubEnv("DALBO_TEST_RUN", "daily");

    // Act, Assert
    expect(testRunOf()).toBe("daily");
    expect(() => testRunOf("dayly")).toThrow(
      "DALBO_TEST_RUN is one of quick, check, whole, daily, not dayly",
    );
  });
});

/** Packages side by side, `a`'s root given. */
const packagesWith = (files: object) => {
  const packages = tempFolder("tags-");
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(packages, path)), { recursive: true });
    writeFileSync(join(packages, path), String(text));
  }
  return packageRootSchema.parse(join(packages, "a"));
};

describe("a config's list", () => {
  it("has its package's own tags, and those of every package's shared-test", () => {
    // Arrange
    const root = packagesWith({
      "a/tests/unit/a.test.ts": tagging("slice:001"),
      "a/tests/helpers/deep/a.ts": tagging("slice:002"),
      "a/shared-test/a.ts": tagging("slice:003"),
      "b/shared-test/deep/b.ts": tagging("slice:004"),
      "b/tests/unit/b.test.ts": tagging("slice:005"),
      "a/src/a.ts": tagging("slice:006"),
    });

    // Act, Assert
    expect(others(settingsOf(root, {}).test?.tags ?? [])).toEqual(
      ["slice:001", "slice:002", "slice:003", "slice:004"].map((name) => ({ name })),
    );
  });

  it("has a folder of features' tags, for the scenarios'", () => {
    // Arrange
    const root = packagesWith({ "a/one.feature": "Feature: a", "a/texts/b.txt": "@slice:9" });

    // Act, Assert
    expect(others(tagsOfFeatures(root, parseTo(FEATURE))).map(({ name }) => name)).toEqual([
      "command:label",
      "slice:012d",
      "test-id:AB-01",
      "test-id:AB-02",
    ]);
  });
});
