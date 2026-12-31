import { describe, expect, it, vi } from "vitest";
import {
  checkResultSchema,
  countsOf,
  type JudgedReport,
  printedAsJson,
  printedInWords,
  type SaysReadAt,
  shownWords,
  withoutJson,
} from "#src/index.ts";

/** What a checker's program prints, with `--json` and without (slice-023h). */

const COMMIT = "a".repeat(40);
const FAILED: JudgedReport = {
  exit: 1,
  lines: [shownWords("✗ a.ts: a let"), shownWords("lets ✗: 1")],
  counts: countsOf([{ of: "let", in: "a.ts" }], true),
};
const WORDS = "✗ a.ts: a let\nlets ✗: 1\n";

/** What the files were read at: `COMMIT`, all of them as committed. */
const readAs =
  (
    answer: Extract<Awaited<ReturnType<SaysReadAt>>, { readonly is: "answered" }>["answer"],
  ): SaysReadAt =>
  () =>
    Promise.resolve({ is: "answered", answer });
const clean = readAs({ commit: COMMIT, isChanged: false });
const changed = readAs({ commit: COMMIT, isChanged: true });
/** The folder can't say, or says half a commit. */
const cantSay: SaysReadAt = () =>
  Promise.resolve({ is: "failed", said: shownWords("git: no such folder") });
const short = readAs({ commit: "abc123", isChanged: false });
const from = (readAt: SaysReadAt) => ({
  checker: "lets",
  countedAt: "2026-12-26T23:30:00Z",
  measuredBy: ["oxc-parser 0.164.0"],
  readAt,
});

describe("a checker's words", () => {
  it("are all it prints where no result is asked for, on stdout, with its exit", () => {
    // Act, Assert
    expect(printedInWords(FAILED)).toStrictEqual({ exit: 1, stdout: WORDS, stderr: "" });
  });
});

describe("a checker's --json", () => {
  it("is one result on stdout, of the shape, with the words on stderr and the same exit", async () => {
    // Act
    const { exit, stdout, stderr } = await printedAsJson(FAILED, from(clean));

    // Assert
    expect({ exit, stderr }).toStrictEqual({ exit: 1, stderr: WORDS });
    expect(checkResultSchema.parse(JSON.parse(stdout))).toStrictEqual({
      format: 1,
      checker: "lets",
      countedAt: "2026-12-26T23:30:00Z",
      commit: COMMIT,
      readFrom: { kind: "commit" },
      measuredBy: ["oxc-parser 0.164.0"],
      passed: false,
      counts: [{ of: "let", in: "a.ts", many: 1, needsApproval: true }],
    });
  });

  it("says it passed where it did, what's let by counted still", async () => {
    // Act
    const { exit, stdout } = await printedAsJson({ ...FAILED, exit: 0 }, from(clean));

    // Assert
    expect(exit).toBe(0);
    expect(checkResultSchema.parse(JSON.parse(stdout))).toMatchObject({
      passed: true,
      counts: [{ many: 1 }],
    });
  });

  it("says files not committed were read, where there are any", async () => {
    // Act
    const { stdout } = await printedAsJson(FAILED, from(changed));

    // Assert
    expect(checkResultSchema.parse(JSON.parse(stdout)).readFrom).toStrictEqual({
      kind: "uncommitted",
    });
  });
});

describe("a checker's --json, with no result to give", () => {
  it("prints nothing on stdout where it couldn't look, which is never none found", async () => {
    // Act
    const printed = await printedAsJson({ ...FAILED, exit: 2, counts: [] }, from(clean));

    // Assert
    expect(printed).toStrictEqual({ exit: 2, stdout: "", stderr: WORDS });
  });

  it("doesn't ask what was read where it couldn't look", async () => {
    // Arrange
    const asked = vi.fn<SaysReadAt>(clean);

    // Act
    await printedAsJson({ ...FAILED, exit: 2, counts: [] }, from(asked));

    // Assert
    expect(asked).not.toHaveBeenCalled();
  });

  it("nor where it can't be told what was read, and says why", async () => {
    // Act
    const printed = await printedAsJson({ ...FAILED, exit: 0 }, from(cantSay));

    // Assert
    expect(printed).toStrictEqual({
      exit: 2,
      stdout: "",
      stderr: `${WORDS}✗ it can't be told which commit lets read, so there's no result: git: no such folder\n`,
    });
  });

  it("nor where the commit it's told isn't a whole one", async () => {
    // Act
    const { exit, stdout } = await printedAsJson({ ...FAILED, exit: 0 }, from(short));

    // Assert
    expect({ exit, stdout }).toStrictEqual({ exit: 2, stdout: "" });
  });
});

describe("a checker's --json, its own count wrong", () => {
  it("fails as that, and never as a commit that can't be told", async () => {
    // Arrange
    const wrong = { ...FAILED, counts: FAILED.counts.map((count) => ({ ...count, many: -1 })) };

    // Act, Assert
    await expect(printedAsJson(wrong, from(clean))).rejects.toThrow(/"many"/u);
  });
});

describe("a checker's own words", () => {
  it("are what's left without --json, wherever it's put", () => {
    // Act, Assert
    expect(withoutJson(["--json", "/a/repo"])).toStrictEqual({ json: true, rest: ["/a/repo"] });
    expect(withoutJson(["/a/repo"])).toStrictEqual({ json: false, rest: ["/a/repo"] });
  });
});
