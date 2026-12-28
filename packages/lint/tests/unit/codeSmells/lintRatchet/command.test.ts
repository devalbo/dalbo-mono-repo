import { fileTextSchema, type RepoPath, repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import type { Argv } from "#src/codeSmells/asked.ts";
import { LINT_USAGE, lintRatchetRun } from "#src/codeSmells/lintRatchet/command.ts";
import { type LintList, lintListSchema } from "#src/codeSmells/lintRatchet/lintRatchet.contract.ts";
import { configPrintedSchema, measuredIn } from "#src/codeSmells/lintRatchet/measured.ts";
import { DAILY_RULES } from "#src/lintCounts/dailyRules.ts";
import { printed, warned } from "#tests/helpers/lintOutput.ts";
import { WORDS } from "./lintScene.ts";

/** lint-counts over a repo, git and oxlint stood in (src/codeSmells/lintRatchet/command.ts). */

const LIST = "lint-counts.approved.json";
const PARAMS = "eslint/max-params";
const AS_CONST = "closed-sets/no-unexplained-as-const";
const FILE = "packages/p/src/a.ts";
const DESIGN = DAILY_RULES.filter(({ mark }) => mark === "design").map(({ rule }) => rule);
const CYCLE = DESIGN.find((rule) => rule === "import/no-cycle");

const config = (level: "warn" | "deny", rules: readonly (typeof DESIGN)[number][]) => {
  const levels = Object.fromEntries(rules.map((rule) => [rule, level]));
  return configPrintedSchema.parse(JSON.stringify({ rules: levels }));
};
const DAILY = config("warn", DESIGN);
/** Every other design rule an error, but one it leaves out where it's asked to. */
const errorsBut = (...rules: readonly (typeof CYCLE)[]) =>
  config(
    "deny",
    DESIGN.filter((rule) => ![PARAMS, AS_CONST, ...rules].includes(rule)),
  );

const listOf = (most: LintList["rows"][number]["most"] | null, daily = DAILY) =>
  lintListSchema.parse({
    approvedBy: WORDS,
    measured: measuredIn(daily),
    rows: most === null ? [] : [{ rule: PARAMS, package: "packages/p", part: "src", most }],
  });

const listed = (...of: Readonly<Parameters<typeof listOf>>) => JSON.stringify(listOf(...of));

const ONE = [
  warned("eslint(max-params)", FILE, 1),
  warned("eslint(curly)", FILE, 2),
  warned("closed-sets(no-unexplained-as-const)", FILE, 3),
];
const COUNTS = [
  { of: AS_CONST, in: FILE, many: 1, needsApproval: false },
  { of: PARAMS, in: FILE, many: 1, needsApproval: true },
];

interface Repo {
  /** As its file has it. */
  readonly list: Argv[number] | null;
  readonly output?: ReturnType<typeof printed>;
  readonly check?: typeof DAILY;
  readonly git?: "can't";
}
/** A repo of one package, its list `list` where it has one, and what's asked and written of it. */
const repoWith = ({ list, output, check = errorsBut(), git }: Repo) => {
  const files = new Map(
    ["packages/p/package.json", FILE, "root.ts", "packages/p/README.md"].map((path) => [path, ""]),
  );
  if (list !== null) files.set(LIST, list);
  const linted: (readonly RepoPath[])[] = [];
  const written: LintList[] = [];
  const run = (...argv: Argv) =>
    lintRatchetRun(argv, {
      portsAt: () => ({
        readText: (path) => fileTextSchema.nullable().parse(files.get(path) ?? null),
        listPaths: () =>
          git === undefined ? [...files.keys()].map((path) => repoPathSchema.parse(path)) : null,
      }),
      lintAt: (_root, paths) => {
        linted.push(paths);
        return output ?? printed(ONE, 1, DAILY_RULES.length);
      },
      // As it is where nothing it's given is let by.
      lintBy: (_root, _config, paths) => printed([], paths.length, 1),
      configAt: (_root, file) => (file === "oxlint.config.ts" ? check : DAILY),
      writeList: (_root, text) => {
        written.push(lintListSchema.parse(JSON.parse(text)));
      },
    });
  return { run, linted, written };
};

describe("lintRatchetRun, judging", () => {
  it("names each package's TypeScript to oxlint, and passes a count at its row", () => {
    // Arrange
    const { run, linted } = repoWith({ list: listed(1) });

    // Act
    const answer = run("/repo");

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      counts: COUNTS,
      lines: [`lint-counts ✓: 1 find, each count as ${LIST} has it`],
    });
    expect(linted).toStrictEqual([[FILE]]);
  });

  it("exits 1 for a count past its row, writing nothing", () => {
    // Arrange
    const { run, written } = repoWith({ list: listed(null) });

    // Act
    const { exit } = run();

    // Assert
    expect({ exit, written }).toStrictEqual({ exit: 1, written: [] });
  });
});

describe("lintRatchetRun, where it can't", () => {
  it.each<readonly [Repo["list"], Argv[number]]>([
    [null, `✗ ${LIST}: not there`],
    ["{", `✗ ${LIST}: not JSON`],
  ])("exits 2, not judged, where the list is %j", (list, line) => {
    // Act
    const answer = repoWith({ list }).run();

    // Assert
    expect(answer).toStrictEqual({ exit: 2, counts: [], lines: [line] });
  });

  it("exits 2 where git can't list the files", () => {
    // Act
    const answer = repoWith({ list: listed(1), git: "can't" }).run();

    // Assert
    expect(answer.exit).toBe(2);
    expect(answer.lines).toStrictEqual(["✗ git couldn't list the root's files"]);
  });

  it.each([
    ["printed nothing", printed(""), "JSON"],
    ["ran fewer rules than the list has", printed(ONE, 1, 300), "ran 300 rules"],
    ["read no file", printed([], 0, DAILY_RULES.length), "read no file"],
  ])("exits 2 where oxlint %s", (_what, output, why) => {
    // Act
    const { exit, lines } = repoWith({ list: listed(1), output }).run();

    // Assert
    expect(exit).toBe(2);
    expect(lines.at(0)).toContain(why);
    expect(lines.at(-1)).toBe("lint-counts ✗: not judged");
  });

  it("says how it's run, given what it doesn't know", () => {
    // Act
    const answer = repoWith({ list: listed(1) }).run("--raise");

    // Assert
    expect(answer).toStrictEqual({ exit: 2, counts: [], lines: [LINT_USAGE] });
  });
});

describe("lintRatchetRun --today", () => {
  it("lowers the list, unasked", () => {
    // Arrange
    const { run, written } = repoWith({ list: listed(4) });

    // Act
    const answer = run("--today");

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      counts: COUNTS,
      lines: [`${LIST}: 1 rows, at today's counts`],
    });
    expect(written).toStrictEqual([listOf(1)]);
  });

  it("says a rule that came to none is to be named, or the check fails", () => {
    // Arrange
    const { run, written } = repoWith({ list: listed(1), check: errorsBut(CYCLE) });

    // Act
    const { exit, lines } = run("--today");

    // Assert
    expect([exit, written.length]).toStrictEqual([0, 1]);
    expect(lines.at(-1)).toContain("✗ import/no-cycle has come to none");
  });
});

describe("lintRatchetRun --today, where a row would rise", () => {
  it("raises no row unasked, nor writes what's measured otherwise: it names each, and exits 1", () => {
    // Arrange
    const rising = repoWith({ list: listed(null) });
    const loosened = repoWith({ list: listed(1, config("deny", DESIGN.slice(1))) });

    // Act
    const answers = [rising.run("--today"), loosened.run("--today")];

    // Assert
    expect(answers.map(({ exit }) => exit)).toStrictEqual([1, 1]);
    expect(answers[0]?.lines).toStrictEqual([
      `✗ packages/p src: ${PARAMS} would rise to 1`,
      `✗ ${LIST} is as it was: a row rises, or what's measured changes, only by --raise --approved-by "<words>"`,
    ]);
    expect(answers[1]?.lines[0]).toContain("measured otherwise");
    expect([rising.written, loosened.written]).toStrictEqual([[], []]);
  });

  it("raises one by --raise, with the words on it", () => {
    // Arrange
    const { run, written } = repoWith({ list: listed(null) });

    // Act
    const { exit } = run("--today", "--raise", "--approved-by", "devalbo: yes");

    // Assert
    expect(exit).toBe(0);
    expect(written[0]?.rows.map(({ most, approvedBy }) => [most, approvedBy])).toStrictEqual([
      [1, "devalbo: yes"],
    ]);
  });
});

describe("lintRatchetRun --today, making the list and refusing one", () => {
  it("makes the list where there's none, by the words alone", () => {
    // Arrange
    const { run, written } = repoWith({ list: null });

    // Act
    const without = run("--today");
    const made = run("--today", "--approved-by", WORDS);

    // Assert
    expect([without.exit, made.exit]).toStrictEqual([1, 0]);
    expect(without.lines.at(-1)).toContain("makes it");
    expect(written).toStrictEqual([listOf(1)]);
  });

  it("takes the words only with --raise, where there's a list", () => {
    // Arrange
    const { run, written } = repoWith({ list: listed(1) });

    // Act
    const { exit } = run("--today", "--approved-by", WORDS);

    // Assert
    expect({ exit, written }).toStrictEqual({ exit: 2, written: [] });
  });

  it("won't write over a list that has a row twice, or one that can't be read", () => {
    // Arrange
    const { approvedBy, measured, rows } = listOf(1);
    const twice = repoWith({
      list: JSON.stringify({ approvedBy, measured, rows: [...rows, ...rows] }),
    });
    const unread = repoWith({ list: "{" });

    // Act
    const exits = [twice.run("--today").exit, unread.run("--today").exit];

    // Assert
    expect([exits, twice.written, unread.written]).toStrictEqual([[1, 2], [], []]);
  });
});
