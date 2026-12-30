import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runOver } from "#tests/unit/writtenOff/planted.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** A real run of Vitest over tests that skip, on two stores, by the preset's settings (slice-040b). What it gives each was tried first, 5.1.2, 2026-12-30. */

const CONFIG = join(import.meta.dirname, "planted.config.ts");
const PASSES = 'it("runs", () => {});\n';
const FOR_SQLITE = '{ tags: ["store-setup:sqlite-only"] }';
const LEFT_OUT = `it("for one", ${FOR_SQLITE}, (c) => { if (process.env.ON === "on-evolu") c.skip(); });\n`;
const ITSELF = "it skipped itself, and nothing beside it says so";
const THOUGH = "it passed, and what's beside it says that it isn't for this run: store-setup";

type Asked = Pick<NonNullable<Parameters<typeof runOver>[1]>, "words">;
const ranOver = (source: ReturnType<typeof join>, asked?: Asked) => {
  const { status, said } = runOver({ "a.test.ts": PASSES + source }, { ...asked, config: CONFIG });
  const lines = said.split("\n");
  return {
    status,
    said,
    refused: lines.filter((line) => line.startsWith("  on-")),
    counts: lines.filter((line) => /^(?:skipped, as|not for this run)/u.test(line)),
  };
};

describe("a run whose skips are as they're written", () => {
  it("passes, and says after Vitest's own count what it didn't do, the deliberate apart", () => {
    // Arrange
    const blocked = 'it("b", { tags: ["blocked-by:slice-002e"] }, () => {});\n';
    const daily = 'it("d", { tags: ["test-phase:daily+"] }, () => {});\n';

    // Act
    const { status, said, refused, counts } = ranOver(LEFT_OUT + blocked + daily);

    // Assert
    expect(status, said).toBe(0);
    expect(refused).toStrictEqual([]);
    expect(counts).toStrictEqual([
      "skipped, as written beside them: 2 by blocked-by:slice-002e",
      "not for this run: 1 by store-setup, 2 by test-phase:daily+",
    ]);
    expect(said.indexOf("skipped, as written")).toBeGreaterThan(said.indexOf("Tests  "));
  });

  it("says nothing where every test was done", () => {
    // Act
    const { status, counts } = ranOver("");

    // Assert
    expect([status, counts]).toStrictEqual([0, []]);
  });
});

describe("a run with a test whose skip isn't as it's written", () => {
  it.each([
    ["skips itself on both, as cl-rv1's fault had it", 'it("a", (c) => { c.skip(); });', ITSELF, 2],
    [
      "skips itself on one store alone",
      'it("a", (c) => { if (process.env.ON === "on-evolu") c.skip(); });',
      ITSELF,
      1,
    ],
    ["is skipped by a hook", 'beforeEach((c) => { c.skip(); }); it("a", () => {});', ITSELF, 4],
    ["passes where it isn't for", `it("a", ${FOR_SQLITE}, () => {});`, THOUGH, 1],
  ])("fails, by the name of each that %s", (_name, source, why, many) => {
    // Act
    const { status, said, refused } = ranOver(source);

    // Assert
    expect(status, said).toBe(1);
    expect(refused, said).toHaveLength(many);
    expect(refused).toContain(`  on-evolu: tests/unit/a.test.ts > a: ${why}`);
    expect(refused.every((line) => line.endsWith(why))).toBe(true);
  });
});

describe("a run that ends another way", () => {
  it("isn't told that a test skipped itself where the hook before it failed", () => {
    // Arrange
    const hook =
      'describe("under", () => { beforeAll(() => { throw new Error("the hook"); }); it("a", () => {}); });';

    // Act
    const { status, said, refused } = ranOver(hook);

    // Assert
    expect(status).toBe(1);
    expect(said).toContain("the hook");
    expect(refused).toStrictEqual([]);
  });

  it("isn't told that a test skipped itself where it was stopped before it, by a bail", () => {
    // Arrange
    const fails = 'it("first", () => { throw new Error("the first"); });';

    // Act
    const { status, refused, counts } = ranOver(
      `${fails} it("a", () => {}); it("b", { tags: ["blocked-by:item-436"] }, () => {});`,
      { words: ["--bail=1"] },
    );

    // Assert
    expect([status, refused, counts]).toStrictEqual([1, [], []]);
  });

  it("is judged by one that skips itself beside one that fails", () => {
    // Act
    const { refused } = ranOver(
      'it("a", (c) => { c.skip(); }); it("b", () => { throw new Error("b"); });',
    );

    // Assert
    expect(refused).toHaveLength(2);
  });
});

describe("a run with a project that has no name", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails though its tests pass, and says which file's it is", () => {
    // Arrange
    vi.stubEnv("PLANTED_UNNAMED", "yes");

    // Act
    const { status, said } = ranOver("");

    // Assert
    expect(status, said).toBe(1);
    expect(said).toContain("Tests  1 passed (1)");
    expect(said).toContain(
      "\n  tests/unit/a.test.ts: its project has no name: give its config one\n",
    );
  });
});

describe("a filtered run", () => {
  it.each([
    ["by a name", ["-t", "runs"]],
    ["by a tag", ["--tags-filter=store-setup:sqlite-only"]],
    ["by a project", ["--project", "on-sqlite"]],
  ])("passes %s where its tests do", (_name, words) => {
    // Act
    const { status, said, refused } = ranOver(LEFT_OUT, { words });

    // Assert
    expect(status, said).toBe(0);
    expect(refused).toStrictEqual([]);
  });

  it("fails by one of its own that skips itself, and says none that it left out", () => {
    // Arrange
    const blocked = 'it("b", { tags: ["blocked-by:slice-002e"] }, () => {});\n';

    // Act
    const { status, refused, counts } = ranOver(`${blocked}it("a", (c) => { c.skip(); });`, {
      words: ["-t", "a"],
    });

    // Assert
    expect([status, refused.length, counts]).toStrictEqual([1, 2, []]);
  });
});
