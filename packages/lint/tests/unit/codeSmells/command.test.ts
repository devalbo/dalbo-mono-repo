/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/command.test.ts at 7ce6e0de0. */
import type { DeepReadonly } from "dalbo-brands";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import type { Argv } from "#src/codeSmells/asked.ts";
import { codeSmellsRun, codeSmellsToday, USAGE } from "#src/codeSmells/command.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";
import { found, printed } from "#tests/helpers/lintOutput.ts";
import { broughtBy } from "#tests/helpers/lists/broughtBy.ts";
import { listOf } from "#tests/helpers/lists/smells.ts";
import type { Words } from "#tests/helpers/written.ts";

/** code-smells over a repo, git and oxlint stood in (src/codeSmells/command.ts). */

const LIST = "code-smells.approved.json";
const LET = { of: "let", in: "packages/p/src/a.ts", many: 1, needsApproval: true };
const ONE_LET = printed([found("let", "packages/p/src/a.ts", 1)], 2, 22);

/** A repo of one package and a file at its root, its list `list` where it has one, and what's asked and written of it. */
type List = ReturnType<typeof listOf> | DeepReadonly<ReturnType<typeof later>>;
type Linted = Parameters<Parameters<typeof codeSmellsRun>[1]["lintAt"]>;
const repoWith = (list: List | Words | null, output: typeof ONE_LET, git: "lists" | "can't") => {
  const files = new Map<Words, Words>([
    ["packages/p/package.json", "{}"],
    ["packages/p/src/a.ts", "let a = 1;\n"],
    ["root.ts", ""],
    ["archive/old.ts", ""],
  ]);
  if (list !== null) files.set(LIST, typeof list === "string" ? list : JSON.stringify(list));
  const linted: { readonly root: Linted[0]; readonly paths: Linted[1] }[] = [];
  const ports: Parameters<typeof codeSmellsRun>[1] = {
    portsAt: () => ({
      readText: (path) => fileTextSchema.nullable().parse(files.get(path) ?? null),
      listPaths: () =>
        Promise.resolve(
          git === "can't" ? null : [...files.keys()].map((path) => repoPathSchema.parse(path)),
        ),
    }),
    lintAt: (root, paths) => {
      linted.push({ root, paths });
      return output;
    },
  };
  const run = (...argv: Argv) => codeSmellsRun(argv, ports);
  return { run, linted, ...broughtBy(codeSmellsToday, ports) };
};

describe("codeSmellsRun, judging", () => {
  it("lints each package's TypeScript and the root's, the archive's left out, and passes a count at its row", async () => {
    // Arrange
    const { run, linted } = repoWith(listOf(["let", 1]), ONE_LET, "lists");

    // Act
    const { exit } = await run("/repo");

    // Assert
    expect(exit).toBe(0);
    expect(linted).toStrictEqual([{ root: "/repo", paths: ["packages/p/src/a.ts", "root.ts"] }]);
  });

  it("exits 1 for a count past its row", async () => {
    // Arrange
    const { run } = repoWith(listOf(), ONE_LET, "lists");

    // Act
    const { exit } = await run();

    // Assert
    expect(exit).toBe(1);
  });

  it.each([
    [null, `✗ ${LIST}: not there`],
    ["{", `✗ ${LIST}: not JSON`],
  ])("exits 2, not judged, where the list is %j", async (list, line) => {
    // Act
    const answer = await repoWith(list, ONE_LET, "lists").run();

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
        approvedBy: APPROVAL,
      },
    ],
  };
};
const LATER = { ...LET, of: "for-later/let", needsApproval: false };

describe("codeSmellsRun, with a smell for later (slice-023k)", () => {
  it("fails nothing for it, counts it by a name of its own, and says how many on the last line", async () => {
    // Act
    const { exit, counts, lines } = await repoWith(later("no rows"), ONE_LET, "lists").run();

    // Assert
    expect({ exit, counts }).toStrictEqual({ exit: 0, counts: [LATER] });
    expect(lines.at(-1)).toMatch(/^code-smells ✓: .*; 1 for later: pnpm counts:for-later$/u);
  });

  it("says it on the last line alone, where a row is to come down", async () => {
    // Act
    const { exit, lines } = await repoWith(later("a row for any"), ONE_LET, "lists").run();

    // Assert
    expect(exit).toBe(1);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.filter((line) => line.includes("for later"))).toStrictEqual(lines.slice(-1));
  });

  it("has its row taken off by codeSmellsToday, and leaves it for later", async () => {
    // Arrange
    const { brought, written } = repoWith(later("a row for let"), ONE_LET, "lists");

    // Act
    const { exit, lines } = await brought(null);

    // Assert
    expect({ exit, lines }).toStrictEqual({
      exit: 0,
      lines: [`${LIST}: 0 rows, at today's counts`],
    });
    expect(written).toStrictEqual([later("no rows")]);
  });
});

describe("codeSmellsRun, where it can't", () => {
  it("exits 2 where git can't list the files", async () => {
    // Act
    const answer = await repoWith(listOf(), ONE_LET, "can't").run();

    // Assert
    expect(answer).toStrictEqual({
      exit: 2,
      counts: [],
      lines: ["✗ git couldn't list the root's files"],
    });
  });

  it("exits 2 where oxlint didn't run, or said something else, neither judged", async () => {
    // Arrange
    const other = printed([{ message: "a slip", labels: [] }], 2, 22);

    // Act
    const answers = await Promise.all(
      [printed("", 3, 22), other].map((output) => repoWith(listOf(), output, "lists").run()),
    );

    // Assert
    expect(answers.map(({ exit, lines }) => [exit, lines.at(-1)])).toStrictEqual([
      [2, "code-smells ✗: not judged"],
      [2, "code-smells ✗: not judged"],
    ]);
  });

  it.each([[["a", "b"]], [["--write"]], [["--today"]]])(
    "says how it's run, given %j",
    async (argv) => {
      // Act
      const answer = await repoWith(listOf(), ONE_LET, "lists").run(...argv);

      // Assert
      expect(answer).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
    },
  );
});

describe("codeSmellsToday", () => {
  it("lowers the list, unasked", async () => {
    // Arrange
    const { brought, written } = repoWith(listOf(["any", 1], ["let", 3]), ONE_LET, "lists");

    // Act
    const answer = await brought(null);

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      counts: [LET],
      lines: [`${LIST}: 1 rows, at today's counts`],
    });
    expect(written).toStrictEqual([listOf(["let", 1])]);
  });

  it("raises no row unasked: it names it, writes nothing, and exits 1", async () => {
    // Arrange
    const { brought, written } = repoWith(listOf(["any", 1]), ONE_LET, "lists");

    // Act
    const { exit, counts, lines } = await brought(null);

    // Assert
    expect({ exit, counts, written }).toStrictEqual({ exit: 1, counts: [LET], written: [] });
    expect(lines).toStrictEqual([
      "✗ packages/p src: let would rise to 1",
      expect.stringContaining(`✗ ${LIST} is as it was: something of it rises only by --raise`),
    ]);
  });

  it("raises one with an approval, and puts it on the row", async () => {
    // Arrange
    const { brought, written } = repoWith(listOf(), ONE_LET, "lists");

    // Act
    const { exit } = await brought(APPROVAL);

    // Assert
    expect({ exit, written }).toStrictEqual({
      exit: 0,
      written: [listOf(["let", 1, APPROVAL])],
    });
  });
});

describe("codeSmellsToday, making the list and refusing one", () => {
  it("makes the list where there's none, by an approval alone", async () => {
    // Arrange
    const { brought, written } = repoWith(null, ONE_LET, "lists");

    // Act
    const without = await brought(null);
    const made = await brought(APPROVAL);

    // Assert
    expect([without.exit, made.exit]).toStrictEqual([1, 0]);
    expect(without.lines.at(-1)).toContain("makes it");
    expect(written).toStrictEqual([listOf(["let", 1])]);
  });

  it("won't write over a list that has a row twice, or one that can't be read", async () => {
    // Arrange
    const twice = repoWith(listOf(["let", 1], ["let", 1]), ONE_LET, "lists");
    const unread = repoWith("{", ONE_LET, "lists");

    // Act
    const answers = await Promise.all([twice.brought(null), unread.brought(null)]);

    // Assert
    expect([answers.map(({ exit }) => exit), twice.written, unread.written]).toStrictEqual([
      [1, 2],
      [],
      [],
    ]);
  });
});
