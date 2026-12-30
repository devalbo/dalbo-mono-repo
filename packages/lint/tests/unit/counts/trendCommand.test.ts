import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { resultText } from "#src/counts/kept.ts";
import { TREND_USAGE, type TrendPorts, trendRun } from "#src/counts/trendCommand.ts";
import { count, FIRST, resultWith, SECOND } from "#tests/helpers/results.ts";

/** What `counts:trend` refuses, and what it passes over and says so (src/counts/trendCommand.ts). */

const KEPT = resultText(resultWith({}));
const FOLDER = "runs";
/** Files by their paths, `runs/<commit>/<file>`. */
const holding = (files: Readonly<Record<ReturnType<typeof join>, typeof KEPT>>): TrendPorts => {
  const paths = Object.keys(files).map((path) => path.split("/"));
  return {
    namesIn: (...folders) => {
      const under = paths.filter((path) => folders.every((folder, at) => path[at] === folder));
      const names = [...new Set(under.map((path) => filePathSchema.parse(path[folders.length])))];
      return names.length === 0 ? null : names;
    },
    read: (...path) =>
      fileTextSchema.parse(new Map(Object.entries(files)).get(join(...path)) ?? "gone"),
  };
};
const AT_FIRST = holding({ [`runs/${FIRST}/lint-dailies.json`]: KEPT });

describe("counts:trend", () => {
  it.each([[[]], [["runs", "--between", FIRST]], [["runs", FIRST, SECOND]], [["runs", "--json"]]])(
    "gives its usage for %j",
    (argv) => {
      // Act
      const answer = trendRun(argv, AT_FIRST);

      // Assert
      expect(answer).toStrictEqual({ exit: 2, lines: [TREND_USAGE] });
    },
  );

  it("says what in the folder isn't a commit's, a hidden file apart, and goes on", () => {
    // Arrange
    const ports = holding({
      [`runs/${FIRST}/lint-dailies.json`]: KEPT,
      [`runs/${FIRST}/.DS_Store`]: KEPT,
      "runs/.DS_Store": KEPT,
      "runs/README.md": KEPT,
    });

    // Act
    const answer = trendRun([FOLDER], ports);

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      lines: ["not read: README.md isn't a commit's folder"],
    });
  });
});

describe("counts:trend --between", () => {
  it("says what moved between the two", () => {
    // Arrange
    const now = resultText(
      resultWith({ commit: SECOND, counts: [count("let", "packages/one/src/a.ts", 2, true)] }),
    );
    const ports = holding({
      [`runs/${FIRST}/lint-dailies.json`]: KEPT,
      [`runs/${SECOND}/lint-dailies.json`]: now,
    });

    // Act
    const answer = trendRun([FOLDER, "--between", FIRST, SECOND], ports);

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      lines: ["lint-dailies:", "up 2: let in packages/one/src/a.ts, none to 2"],
    });
  });
});

describe("counts:trend, of what it can't read", () => {
  it.each([
    { what: "no such folder", ports: holding({}), says: ["runs: no such folder"] },
    {
      what: "none kept",
      ports: holding({ "runs/README.md": KEPT }),
      says: ["nothing is kept in runs"],
    },
    {
      what: "one that isn't a result",
      ports: holding({ [`runs/${FIRST}/lint-dailies.json`]: shownWords("{") }),
      says: [`${FIRST}/lint-dailies.json isn't a check's result: it isn't JSON`],
    },
    {
      what: "one under another commit",
      ports: holding({ [`runs/${SECOND}/lint-dailies.json`]: KEPT }),
      says: [`${SECOND}/lint-dailies.json says it's ${FIRST}/lint-dailies.json`],
    },
    {
      what: "one under another checker's name",
      ports: holding({ [`runs/${FIRST}/naked-types.json`]: KEPT }),
      says: [`${FIRST}/naked-types.json says it's ${FIRST}/lint-dailies.json`],
    },
  ])("exits 2 with $what", ({ ports, says }) => {
    // Act
    const answer = trendRun([FOLDER], ports);

    // Assert
    expect(answer).toStrictEqual({ exit: 2, lines: says });
  });

  it("names what's wrong at both commits at once", () => {
    // Act
    const answer = trendRun([FOLDER, "--between", SECOND, "abc"], AT_FIRST);

    // Assert
    expect(answer).toStrictEqual({
      exit: 2,
      lines: [`nothing was kept for ${SECOND}`, "nothing was kept for abc"],
    });
  });
});
