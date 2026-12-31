import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  testRunOf,
  packageRootSchema,
  settingsOf,
  TAG_GROUPS,
  tagsOfFeatures,
  tempFolder,
  type TestRun,
  type testFileSchema,
  type testFileTextSchema,
} from "dalbo-vitest-preset";
import { testRunNamed } from "#src/tags/forVitest.ts";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { tagsForVitest } from "#src/tags/forVitest.ts";
import type { writtenTagSchema } from "#src/tags/tags.contract.ts";
import { FEATURE, filesOf, parseTo } from "#tests/helpers/tagged.ts";

/** What Vitest is told of the tags, by which run it is (slice-031f, TAG-05). */

type Tag = z.input<typeof writtenTagSchema>;
const tagging = (...tags: readonly Tag[]) =>
  `it("a", { tags: ${JSON.stringify(tags)} }, () => {});`;
const STOPPED = ["blocked-by:slice-002e", "test-phase:by-hand"];
const DAILY = ["test-phase:daily+", "test-type:stress"];
const RUN = ["slice:012d", "test-phase:check+", "test-type:unit"];

/** The open groups' alone, and what's wrong: the closed ones' are always there. */
const CLOSED = /^(?:test-type|test-phase|flaky|store-setup):/u;
const others = (tags: ReturnType<typeof tagsForVitest>) =>
  tags.filter(({ name }) => !CLOSED.test(name));
type ClosedGroup = "test-type" | "test-phase" | "flaky" | "store-setup";
const CLOSED_GROUPS: readonly ClosedGroup[] = ["test-type", "test-phase", "flaky", "store-setup"];
/** A tag as the list has it: its name, and that it's skipped where it is. */
const listedAs = (name: Tag, skipped: readonly Tag[]) =>
  skipped.includes(name) ? { name, skip: true } : { name };

describe("a run's list of tags", () => {
  it("has every value of the four closed groups, with no file at all", () => {
    // Act
    const listed = tagsForVitest([], "check");

    // Assert
    const every = CLOSED_GROUPS.flatMap((group) =>
      [...TAG_GROUPS[group].options].map((value) => `${group}:${value}`),
    );
    expect(listed.map(({ name }) => name)).toStrictEqual(every.toSorted());
    expect(listed.filter(({ skip }) => skip === true).map(({ name }) => name)).toStrictEqual([
      "test-phase:by-hand",
      "test-phase:daily+",
      "test-type:stress",
    ]);
  });

  it.each<[run: TestRun, skipped: readonly Tag[]]>([
    ["check", [...STOPPED, ...DAILY]],
    ["whole", [...STOPPED, ...DAILY]],
    ["daily", STOPPED],
  ])("says what's skipped, in a %s", (run, skipped) => {
    // Arrange
    const files = filesOf({ "a.ts": tagging(...STOPPED, ...DAILY, ...RUN) });
    const named = new Set([...STOPPED, ...DAILY, ...RUN]);

    // Act, Assert
    expect(tagsForVitest(files.values(), run).filter(({ name }) => named.has(name))).toStrictEqual(
      [...STOPPED, ...DAILY, ...RUN].toSorted().map((name) => listedAs(name, skipped)),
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
    expect(others(tagsForVitest(files.values(), "check"))).toStrictEqual([{ name: "TX-02" }]);
  });
});

describe("which run it is", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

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
    expect(() => testRunNamed("dayly")).toThrow(
      "DALBO_TEST_RUN is one of quick, check, whole, daily, not dayly",
    );
  });
});

/** A repo with these files, by their paths in it. */
type Texts = Readonly<Record<z.input<typeof testFileSchema>, z.input<typeof testFileTextSchema>>>;
const repoWith = (files: Texts) => {
  const repo = tempFolder("tags-");
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  }
  return repo;
};
const rootIn = (repo: ReturnType<typeof repoWith>, path: z.input<typeof testFileSchema>) =>
  packageRootSchema.parse(join(repo, path));
const listedFor = (root: ReturnType<typeof rootIn>) =>
  others(settingsOf(root, {}).test?.tags ?? []);

describe("a config's list", () => {
  it("has its package's own tags, and those of every package's shared-test", () => {
    // Arrange
    const repo = repoWith({
      "packages/a/tests/unit/a.test.ts": tagging("slice:001"),
      "packages/a/tests/helpers/deep/a.ts": tagging("slice:002"),
      "packages/a/shared-test/a.ts": tagging("slice:003"),
      "packages/b/shared-test/deep/b.ts": tagging("slice:004"),
      "packages/b/tests/unit/b.test.ts": tagging("slice:005"),
      "packages/a/src/a.ts": tagging("slice:006"),
    });

    // Act, Assert
    expect(listedFor(rootIn(repo, "packages/a"))).toStrictEqual(
      ["slice:001", "slice:002", "slice:003", "slice:004"].map((name) => ({ name })),
    );
  });

  it("has every package's shared-test in a copy that StrykerJS makes, which has no package beside it", () => {
    // Arrange
    const repo = repoWith({
      "packages/a/tests/unit/a.test.ts": tagging("slice:001"),
      "packages/b/shared-test/b.ts": tagging("slice:002"),
      "packages-planted/sandbox-1/tests/unit/a.test.ts": tagging("slice:003"),
    });

    // Act, Assert
    expect(listedFor(rootIn(repo, "packages-planted/sandbox-1"))).toStrictEqual(
      ["slice:002", "slice:003"].map((name) => ({ name })),
    );
  });

  it("has a folder of features' tags, for the scenarios'", () => {
    // Arrange
    const root = rootIn(
      repoWith({ "a/one.feature": "Feature: a", "a/texts/b.txt": "@slice:9" }),
      "a",
    );

    // Act, Assert
    expect(others(tagsOfFeatures(root, parseTo(FEATURE))).map(({ name }) => name)).toStrictEqual([
      "command:label",
      "slice:012d",
      "test-id:AB-01",
      "test-id:AB-02",
    ]);
  });
});
