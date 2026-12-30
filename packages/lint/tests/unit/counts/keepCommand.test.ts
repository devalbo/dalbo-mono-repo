import { shownWords } from "dalbo-brands";
import { commitSchema, fileTextSchema } from "dalbo-facts";
import { VersionControlFailedError } from "dalbo-version-control";
import { describe, expect, it, vi } from "vitest";
import { type Checker, CHECKERS } from "#src/checkers/checkers.ts";
import { KEEP_USAGE, type KeepPorts, keepRun, type Ran } from "#src/counts/keepCommand.ts";
import { resultText } from "#src/counts/kept.ts";
import { count, FIRST, resultWith, SECOND } from "#tests/helpers/results.ts";

/** What `counts:keep` keeps, and what it refuses (src/counts/keepCommand.ts). */

const NOTHING = fileTextSchema.parse("");
/** naked-types, and three this repo is said not to have. */
const FOUR = CHECKERS.filter(({ checker }) =>
  ["folder-sizes", "limits-approved", "package-rules", "naked-types"].includes(checker),
);
const NAKED = CHECKERS.filter(({ checker }) => checker === "naked-types");
const RESULT = resultWith({ checker: "naked-types", counts: [count("string", "a.ts", 1, true)] });
const printed = (result: typeof RESULT): Ran => ({
  exit: 0,
  stdout: fileTextSchema.parse(resultText(result)),
  stderr: NOTHING,
});
/** A repo at FIRST whose one checker finds what its list lets by, but as `over` says. */
const portsWith = (over: Partial<KeepPorts>) => {
  const keep = vi.fn<KeepPorts["keep"]>();
  const ports: KeepPorts = {
    head: () => Promise.resolve(commitSchema.parse(FIRST)),
    isHere: () => true,
    run: () => Promise.resolve(printed(RESULT)),
    kept: () => null,
    readText: () => fileTextSchema.parse('{ "rows": [{ "file": "a.ts", "most": 1 }] }'),
    packages: () => [],
    keep,
    ...over,
  };
  return { ports, keep };
};
const kept = (over: Partial<KeepPorts>, checkers: readonly Checker[]) => {
  const { ports, keep } = portsWith(over);
  return { answer: keepRun(["runs"], checkers, ports), keep };
};

describe("counts:keep", () => {
  it("keeps what each checker counted, and names those this repo hasn't", async () => {
    // Arrange
    const { answer, keep } = kept({ isHere: ({ checker }) => checker === "naked-types" }, FOUR);

    // Act
    const said = await answer;

    // Assert
    expect(said).toStrictEqual({
      exit: 0,
      lines: [
        `kept: naked-types at ${FIRST}`,
        "not in this repo, so not run: folder-sizes, limits-approved, package-rules",
      ],
    });
    expect(keep.mock.calls).toStrictEqual([[RESULT, resultText(RESULT)]]);
  });
});

/** Each a result that isn't kept, and why. */
const REFUSED = [
  {
    what: "files that aren't committed",
    result: resultWith({ checker: "naked-types", readFrom: { kind: "uncommitted" } }),
    says: ["not kept: naked-types read files that aren't committed"],
  },
  {
    what: "another commit",
    result: resultWith({ checker: "naked-types", commit: SECOND }),
    says: [`not kept: naked-types read ${SECOND}, not ${FIRST}`],
  },
  {
    what: "another checker's",
    result: resultWith({}),
    says: ["not kept: naked-types says it's lint-dailies"],
  },
  {
    what: "what its list doesn't let by",
    result: resultWith({ checker: "naked-types" }),
    says: [
      "not kept: naked-types and its approved list disagree",
      "  a.ts: 0 counted, and naked-types.approved.json has 1",
    ],
  },
];

describe("counts:keep, given a result", () => {
  it.each(REFUSED)("keeps none that read $what", async ({ result, says }) => {
    // Arrange
    const { answer, keep } = kept({ run: () => Promise.resolve(printed(result)) }, NAKED);

    // Act
    const said = await answer;

    // Assert
    expect(said).toStrictEqual({ exit: 1, lines: says });
    expect(keep).not.toHaveBeenCalled();
  });

  it("keeps a failed one as it is, since its list was found wrong already", async () => {
    // Arrange
    const failed = resultWith({ checker: "naked-types", passed: false });
    const { answer, keep } = kept(
      { run: () => Promise.resolve({ ...printed(failed), exit: 1 }) },
      NAKED,
    );

    // Act
    const { exit } = await answer;

    // Assert
    expect(exit).toBe(0);
    expect(keep).toHaveBeenCalledTimes(1);
  });
});

/** Each way a checker can end with no result. */
const NO_RESULT: readonly Partial<Ran>[] = [
  { exit: 2 },
  { exit: null },
  { exit: 1, stdout: NOTHING },
];

describe("counts:keep, where a checker has no result", () => {
  it.each(NO_RESULT.map((ran) => ({ ran })))(
    "says why, and keeps none, where it ended with $ran",
    async ({ ran }) => {
      // Arrange
      const stderr = fileTextSchema.parse("no git\n\n");
      const { answer, keep } = kept(
        {
          run: () => Promise.resolve({ ...printed(RESULT), ...ran, stderr }),
        },
        NAKED,
      );

      // Act
      const said = await answer;

      // Assert
      expect(said).toStrictEqual({
        exit: 1,
        lines: [
          "not kept: naked-types couldn't look, which isn't the same as finding 0",
          "  no git",
        ],
      });
      expect(keep).not.toHaveBeenCalled();
    },
  );

  it("keeps none whose words aren't a result", async () => {
    // Arrange
    const words = { ...printed(RESULT), stdout: fileTextSchema.parse("✓") };

    // Act
    const said = await kept({ run: () => Promise.resolve(words) }, NAKED).answer;

    // Assert
    expect(said).toStrictEqual({
      exit: 1,
      lines: ["not kept: what naked-types printed isn't a check's result: it isn't JSON"],
    });
  });
});

describe("counts:keep, run again", () => {
  it("exits 2, naming the file, where one kept already isn't a result", async () => {
    // Act
    const said = await kept({ kept: () => fileTextSchema.parse("{") }, NAKED).answer;

    // Assert
    expect(said).toStrictEqual({
      exit: 2,
      lines: [`${FIRST}/naked-types.json isn't a check's result: it isn't JSON`],
    });
  });

  it("runs none that's kept already", async () => {
    // Arrange
    const run = vi.fn<KeepPorts["run"]>();

    // Act
    const said = await kept({ run, kept: () => printed(RESULT).stdout }, NAKED).answer;

    // Assert
    expect(said).toStrictEqual({ exit: 0, lines: [`already kept: naked-types at ${FIRST}`] });
    expect(run).not.toHaveBeenCalled();
  });
});

describe("counts:keep, where it can't begin", () => {
  it.each([
    {
      what: "the commit can't be told",
      over: { head: () => Promise.reject(new VersionControlFailedError(shownWords("it broke"))) },
      says: "it can't be told which commit this is",
    },
    {
      what: "no checker is there",
      over: { isHere: () => false },
      says: "no checker of the list is in this repo",
    },
  ])("exits 2 where $what", async ({ over, says }) => {
    // Act
    const said = await kept(over, NAKED).answer;

    // Assert
    expect(said).toStrictEqual({ exit: 2, lines: [says] });
  });

  it("lets a fault of our own through, as no answer of version control's", async () => {
    // Arrange
    const ours = new TypeError("a fault of ours");

    // Act
    const { answer } = kept({ head: () => Promise.reject(ours) }, NAKED);

    // Assert
    await expect(answer).rejects.toBe(ours);
  });

  it.each([[[]], [["--json"]], [["runs", "more"]]])("gives its usage for %j", async (argv) => {
    // Act
    const said = await keepRun(argv, NAKED, portsWith({}).ports);

    // Assert
    expect(said).toStrictEqual({ exit: 2, lines: [KEEP_USAGE] });
  });
});
