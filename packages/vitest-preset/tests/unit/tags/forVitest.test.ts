import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { tagsForVitest, testRunOf } from "../../../src/tags/forVitest.ts";
import { settingsOf, tagsOfFeatures } from "../../../src/index.ts";
import { tempFolder } from "../../../src/tempFolders.ts";
import { FEATURE, filesOf, parseTo } from "../../helpers/tagged.ts";

/** What Vitest is told of the tags, by which run it is (slice-031f, TAG-05). */

const tagging = (...tags: readonly string[]): string =>
  `it("a", { tags: ${JSON.stringify(tags)} }, () => {});`;
const STOPPED = ["blocked-by:slice-002e", "test-phase:by-hand"];
const DAILY = ["test-phase:daily+", "test-type:stress"];
const RUN = ["slice:012d", "test-phase:check+", "test-type:unit"];

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("a run's list of tags", () => {
  it.each(["check", "daily"] as const)("says what's skipped, in a %s", (run) => {
    const files = filesOf({ "a.ts": tagging(...STOPPED, ...DAILY, ...RUN) });
    const skipped = run === "check" ? [...STOPPED, ...DAILY] : STOPPED;
    expect(tagsForVitest(files.values(), run)).toEqual(
      [...STOPPED, ...DAILY, ...RUN]
        .toSorted()
        .map((name) => (skipped.includes(name) ? { name, skip: true } : { name })),
    );
  });

  it("has a wrong tag once, but one Vitest would stop on, and passes over a broken file", () => {
    const files = filesOf({
      "a.ts": tagging("TX-02", "sliks tx", "slice:*", "a&b"),
      "b.ts": tagging("TX-02"),
      "c.ts": "const a = ;",
    });
    expect(tagsForVitest(files.values(), "check")).toEqual([{ name: "TX-02" }]);
  });
});

describe("which run it is", () => {
  it("is a check where nothing says", () => {
    const { DALBO_TEST_RUN: _set, ...rest } = process.env;
    vi.stubGlobal("process", { ...process, env: rest });
    expect(testRunOf()).toBe("check");
    vi.unstubAllGlobals();
  });

  it("is what DALBO_TEST_RUN says, a check where it isn't set, and nothing else", () => {
    vi.stubEnv("DALBO_TEST_RUN", "");
    expect(testRunOf()).toBe("check");
    vi.stubEnv("DALBO_TEST_RUN", "daily");
    expect(testRunOf()).toBe("daily");
    expect(() => testRunOf("dayly")).toThrow("DALBO_TEST_RUN is check or daily, not dayly");
  });
});

/** Packages side by side, `a`'s root given. */
const packagesWith = (files: Readonly<Record<string, string>>): string => {
  const packages = tempFolder("tags-");
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(packages, path)), { recursive: true });
    writeFileSync(join(packages, path), text);
  }
  return join(packages, "a");
};

describe("a config's list", () => {
  it("has its package's own tags, and those of every package's shared-test", () => {
    const root = packagesWith({
      "a/tests/unit/a.test.ts": tagging("slice:001"),
      "a/tests/helpers/deep/a.ts": tagging("slice:002"),
      "a/shared-test/a.ts": tagging("slice:003"),
      "b/shared-test/deep/b.ts": tagging("slice:004"),
      "b/tests/unit/b.test.ts": tagging("slice:005"),
      "a/src/a.ts": tagging("slice:006"),
    });
    expect(settingsOf(root, {}).test?.tags).toEqual(
      ["slice:001", "slice:002", "slice:003", "slice:004"].map((name) => ({ name })),
    );
  });

  it("has a folder of features' tags, for the scenarios'", () => {
    const root = packagesWith({ "a/one.feature": "Feature: a", "a/texts/b.txt": "@slice:9" });
    expect(tagsOfFeatures(root, parseTo(FEATURE)).map(({ name }) => name)).toEqual([
      "command:label",
      "slice:012d",
      "store-setup:none",
      "test-id:AB-01",
      "test-id:AB-02",
    ]);
  });
});
