import { describe, expect, it } from "vitest";
import {
  type AsksGit,
  checkResultSchema,
  countsOf,
  type JudgedReport,
  printedAsJson,
  printedInWords,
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

/** git, at `COMMIT`, with nothing changed unless said. */
const clean: AsksGit = (question) => shownWords(question === "rev-parse HEAD" ? `${COMMIT}\n` : "");
const changed: AsksGit = (question) =>
  question === "status --porcelain" ? shownWords("?? b.ts\n") : clean(question);
/** git, unable to say what `fails` asks. */
const cantSay = (fails: Parameters<AsksGit>[0]): AsksGit => {
  const git: AsksGit = (question) => (question === fails ? null : clean(question));
  return git;
};
const from = (git: AsksGit) => ({
  checker: "lets",
  countedAt: "2026-12-26T23:30:00Z",
  measuredBy: ["oxc-parser 0.164.0"],
  git,
});

describe("a checker's words", () => {
  it("are all it prints where no result is asked for, on stdout, with its exit", () => {
    // Act, Assert
    expect(printedInWords(FAILED)).toStrictEqual({ exit: 1, stdout: WORDS, stderr: "" });
  });
});

describe("a checker's --json", () => {
  it("is one result on stdout, of the shape, with the words on stderr and the same exit", () => {
    // Act
    const { exit, stdout, stderr } = printedAsJson(FAILED, from(clean));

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

  it("says it passed where it did, what's let by counted still", () => {
    // Act
    const { exit, stdout } = printedAsJson({ ...FAILED, exit: 0 }, from(clean));

    // Assert
    expect(exit).toBe(0);
    expect(checkResultSchema.parse(JSON.parse(stdout))).toMatchObject({
      passed: true,
      counts: [{ many: 1 }],
    });
  });

  it("says files not committed were read, where git has any", () => {
    // Act
    const { stdout } = printedAsJson(FAILED, from(changed));

    // Assert
    expect(checkResultSchema.parse(JSON.parse(stdout)).readFrom).toStrictEqual({
      kind: "uncommitted",
    });
  });
});

describe("a checker's --json, with no result to give", () => {
  it("prints nothing on stdout where it couldn't look, which is never none found", () => {
    // Act
    const printed = printedAsJson({ ...FAILED, exit: 2, counts: [] }, from(clean));

    // Assert
    expect(printed).toStrictEqual({ exit: 2, stdout: "", stderr: WORDS });
  });

  it.each<Parameters<AsksGit>[0]>(["rev-parse HEAD", "status --porcelain"])(
    "nor where git can't say: %s",
    (fails) => {
      // Act
      const printed = printedAsJson({ ...FAILED, exit: 0 }, from(cantSay(fails)));

      // Assert
      expect(printed).toStrictEqual({
        exit: 2,
        stdout: "",
        stderr: `${WORDS}✗ git couldn't say which commit lets read, so there's no result\n`,
      });
    },
  );
});

describe("a checker's own words", () => {
  it("are what's left without --json, wherever it's put", () => {
    // Act, Assert
    expect(withoutJson(["--json", "/a/repo"])).toStrictEqual({ json: true, rest: ["/a/repo"] });
    expect(withoutJson(["/a/repo"])).toStrictEqual({ json: false, rest: ["/a/repo"] });
  });
});
