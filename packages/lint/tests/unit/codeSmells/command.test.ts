/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/command.test.ts at 7ce6e0de0. */
import type { DeepReadonly } from "dalbo-brands";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { Argv } from "#src/codeSmells/asked.ts";
import { codeSmellsRun, USAGE } from "#src/codeSmells/command.ts";
import { found, printed } from "#tests/helpers/lintOutput.ts";
import { listOf } from "#tests/helpers/smells.ts";
import type { Json, Words } from "#tests/helpers/written.ts";

/** code-smells over a repo, git and oxlint stood in (src/codeSmells/command.ts). */

const LIST = "code-smells.approved.json";
const LET = { of: "let", in: "packages/p/src/a.ts", many: 1, needsApproval: true };
const ONE_LET = printed([found("let", "packages/p/src/a.ts", 1)], 2);

/** A repo of one package and a file at its root, its list `list` where it has one, and what's asked and written of it. */
type List = ReturnType<typeof listOf> | DeepReadonly<ReturnType<typeof later>>;
type Linted = Parameters<Parameters<typeof codeSmellsRun>[1]["lintAt"]>;
const repoWith = (
  list: List | Words | null,
  output = ONE_LET,
  git: "lists" | "can't" = "lists",
) => {
  const files = new Map<Words, Words>([
    ["packages/p/package.json", "{}"],
    ["packages/p/src/a.ts", "let a = 1;\n"],
    ["root.ts", ""],
    ["archive/old.ts", ""],
  ]);
  if (list !== null) files.set(LIST, typeof list === "string" ? list : JSON.stringify(list));
  const linted: { readonly root: Linted[0]; readonly paths: Linted[1] }[] = [];
  const written: Json[] = [];
  const run = (...argv: Argv) =>
    codeSmellsRun(argv, {
      portsAt: () => ({
        readText: (path) => fileTextSchema.nullable().parse(files.get(path) ?? null),
        listPaths: () =>
          git === "can't" ? null : [...files.keys()].map((path) => repoPathSchema.parse(path)),
      }),
      lintAt: (root, paths) => {
        linted.push({ root, paths });
        return output;
      },
      writeList: (_root, text) => {
        written.push(z.json().parse(JSON.parse(text)));
      },
    });
  return { run, linted, written };
};

describe("codeSmellsRun, judging", () => {
  it("lints each package's TypeScript and the root's, the archive's left out, and passes a count at its row", () => {
    // Arrange
    const { run, linted } = repoWith(listOf(["let", 1]));

    // Act
    const { exit } = run("/repo");

    // Assert
    expect(exit).toBe(0);
    expect(linted).toStrictEqual([{ root: "/repo", paths: ["packages/p/src/a.ts", "root.ts"] }]);
  });

  it("exits 1 for a count past its row, writing nothing", () => {
    // Arrange
    const { run, written } = repoWith(listOf());

    // Act
    const { exit } = run();

    // Assert
    expect({ exit, written }).toStrictEqual({ exit: 1, written: [] });
  });

  it.each([
    [null, `✗ ${LIST}: not there`],
    ["{", `✗ ${LIST}: not JSON`],
  ])("exits 2, not judged, where the list is %j", (list, line) => {
    // Act
    const answer = repoWith(list).run();

    // Assert
    expect(answer).toStrictEqual({ exit: 2, counts: [], lines: [line] });
  });
});

/** A list with `let` for later, and one row where it's given. */
const later = (row: "a row for let" | "a row for any" | "no rows") => {
  const rows = {
    "a row for let": listOf(["let", 1]),
    "a row for any": listOf(["any", 1]),
    "no rows": listOf(),
  };
  return {
    ...rows[row],
    forLater: [
      {
        smell: "let",
        laterFor: { is: "scenario-style" },
        why: "a step's own",
        approvedBy: "devalbo: yes",
      },
    ],
  };
};
const LATER = { ...LET, of: "for-later/let", needsApproval: false };

describe("codeSmellsRun, with a smell for later (slice-023k)", () => {
  it("fails nothing for it, counts it by a name of its own, and says how many on the last line", () => {
    // Act
    const { exit, counts, lines } = repoWith(later("no rows")).run();

    // Assert
    expect({ exit, counts }).toStrictEqual({ exit: 0, counts: [LATER] });
    expect(lines.at(-1)).toMatch(/^code-smells ✓: .*; 1 for later: pnpm counts:for-later$/u);
  });

  it("says it on the last line alone, where a row is to come down", () => {
    // Act
    const { exit, lines } = repoWith(later("a row for any")).run();

    // Assert
    expect(exit).toBe(1);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.filter((line) => line.includes("for later"))).toStrictEqual(lines.slice(-1));
  });

  it("takes its row off by --today, and leaves it for later", () => {
    // Arrange
    const { run, written } = repoWith(later("a row for let"));

    // Act
    const { exit, lines } = run("--today");

    // Assert
    expect({ exit, lines }).toStrictEqual({
      exit: 0,
      lines: [`${LIST}: 0 rows, at today's counts`],
    });
    expect(written).toStrictEqual([later("no rows")]);
  });
});

describe("codeSmellsRun, where it can't", () => {
  it("exits 2 where git can't list the files", () => {
    // Act
    const answer = repoWith(listOf(), ONE_LET, "can't").run();

    // Assert
    expect(answer).toStrictEqual({
      exit: 2,
      counts: [],
      lines: ["✗ git couldn't list the root's files"],
    });
  });

  it("exits 2 where oxlint didn't run, or said something else, neither judged", () => {
    // Arrange
    const other = printed([{ message: "a slip", labels: [] }], 2);

    // Act
    const answers = [printed(""), other].map((output) => repoWith(listOf(), output).run());

    // Assert
    expect(answers.map(({ exit, lines }) => [exit, lines.at(-1)])).toStrictEqual([
      [2, "code-smells ✗: not judged"],
      [2, "code-smells ✗: not judged"],
    ]);
  });

  it.each([
    [["a", "b"]],
    [["--write"]],
    [["--raise"]],
    [["--approved-by", "devalbo: yes"]],
    [["--today", "--raise"]],
    [["--today", "--approved-by", ""]],
  ])("says how it's run, given %j", (argv) => {
    // Act
    const answer = repoWith(listOf()).run(...argv);

    // Assert
    expect(answer).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
  });
});

describe("codeSmellsRun --today", () => {
  it("lowers the list, unasked", () => {
    // Arrange
    const { run, written } = repoWith(listOf(["any", 1], ["let", 3]));

    // Act
    const answer = run("--today");

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      counts: [LET],
      lines: [`${LIST}: 1 rows, at today's counts`],
    });
    expect(written).toStrictEqual([listOf(["let", 1])]);
  });

  it("raises no row unasked: it names it, writes nothing, and exits 1", () => {
    // Arrange
    const { run, written } = repoWith(listOf(["any", 1]));

    // Act
    const { exit, counts, lines } = run("--today");

    // Assert
    expect({ exit, counts, written }).toStrictEqual({ exit: 1, counts: [LET], written: [] });
    expect(lines).toStrictEqual([
      "✗ packages/p src: let would rise to 1",
      `✗ ${LIST} is as it was: a row rises only by --raise --approved-by "<words>"`,
    ]);
  });

  it("raises one by --raise, with the words on it", () => {
    // Arrange
    const { run, written } = repoWith(listOf());

    // Act
    const { exit } = run("--today", "--raise", "--approved-by", "devalbo: yes");

    // Assert
    expect({ exit, written }).toStrictEqual({
      exit: 0,
      written: [listOf(["let", 1, "devalbo: yes"])],
    });
  });
});

describe("codeSmellsRun --today, making the list and refusing one", () => {
  it("takes the words only with --raise, where there's a list", () => {
    // Arrange
    const { run, written } = repoWith(listOf(["let", 1]));

    // Act
    const answer = run("--today", "--approved-by", "devalbo: yes");

    // Assert
    expect(answer).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
    expect(written).toStrictEqual([]);
  });

  it("makes the list where there's none, by the words alone", () => {
    // Arrange
    const { run, written } = repoWith(null);

    // Act
    const without = run("--today");
    const made = run("--today", "--approved-by", listOf().approvedBy);

    // Assert
    expect([without.exit, made.exit]).toStrictEqual([1, 0]);
    expect(without.lines.at(-1)).toContain("makes it");
    expect(written).toStrictEqual([listOf(["let", 1])]);
  });

  it("won't write over a list that has a row twice, or one that can't be read", () => {
    // Arrange
    const twice = repoWith(listOf(["let", 1], ["let", 1]));
    const unread = repoWith("{");

    // Act
    const exits = [twice.run("--today").exit, unread.run("--today").exit];

    // Assert
    expect([exits, twice.written, unread.written]).toStrictEqual([[1, 2], [], []]);
  });
});
