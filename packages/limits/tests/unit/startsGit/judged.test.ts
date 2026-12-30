import { describe, expect, it } from "vitest";
import { startsGitReport } from "#src/startsGit/check.ts";
import { type GitUse, PUTS_TOGETHER } from "#src/startsGit/startsGit.contract.ts";
import { pathsOf } from "#tests/helpers/fakePorts.ts";
import { listOf, together, uses } from "./asked.ts";

/** What starts-git makes of what was found (slice-066, Design 8). */

const A = "packages/a/bin/a.ts";
const [GIT_TS = ""] = PUTS_TOGETHER;
const HELD = [...PUTS_TOGETHER, ...pathsOf(A)];
const MANY = String(HELD.length);
const judged = (found: ReturnType<typeof uses>, list: ReturnType<typeof listOf>) =>
  startsGitReport([...together(), ...found], HELD, list);

describe("what leads to git, in a file that isn't listed", () => {
  it.each<readonly [GitUse["is"], ReturnType<typeof String.raw>]>([
    ["name", "git by its name: ask what's committed through `dalbo-version-control`"],
    ["key", "`git` as a key"],
    ["files", "one of git's own files"],
    ["any-program", "a shell, or what could be one"],
    ["package", "git's own package: ask"],
    ["given-on", "git's own package given on"],
  ])("is refused at its place, as %s", (is, said) => {
    // Act
    const { exit, lines } = judged(uses(A, 1, is), []);

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain(`✗ ${A}:1:5: ${said}`);
    expect(lines.at(-1)).toBe(`starts-git ✗: 1 refused, of ${MANY} files`);
  });

  it("is counted, each as needing an approval", () => {
    // Act
    const { counts } = judged(uses(A, 2, "name"), []);

    // Assert
    expect(counts).toStrictEqual([{ of: "name", in: A, many: 2, needsApproval: true }]);
  });
});

describe("the files that put the two together", () => {
  it("take git's package, uncounted", () => {
    // Act
    const report = judged([], []);

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [],
      lines: [`starts-git ✓: ${MANY} files, and none leads to git but the 0 listed, 0 in all`],
    });
  });

  it("are let by for that alone, and never give it on", () => {
    // Act
    const { exit, lines } = judged(
      [...uses(GIT_TS, 1, "name"), ...uses(GIT_TS, 1, "given-on")],
      [],
    );

    // Assert
    expect(exit).toBe(1);
    expect(lines).toHaveLength(3);
  });

  it("are each refused once they don't take it", () => {
    // Act
    const { lines } = startsGitReport([], HELD, []);

    // Assert
    expect(lines.slice(0, -1)).toStrictEqual(
      PUTS_TOGETHER.map(
        (file) => `✗ ${file}: doesn't take git's package now: take it out of PUTS_TOGETHER`,
      ),
    );
  });
});

describe("a file that's listed", () => {
  it("passes at its count", () => {
    // Act
    const { exit, lines } = judged(uses(A, 2, "name"), listOf([A, 2]));

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual([
      `starts-git ✓: ${MANY} files, and none leads to git but the 1 listed, 2 in all`,
    ]);
  });

  it("is refused past it, with every place there is", () => {
    // Act
    const { exit, lines } = judged(uses(A, 2, "name"), listOf([A, 1]));

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(
      `✗ ${A}: 2, past the 1 starts-git.approved.json has: they're at 1:5, 2:5`,
    );
    expect(lines).toHaveLength(4);
  });

  it.each([
    [2, `✗ ${A}: 2, below the 3 starts-git.approved.json has: lower its row to 2`],
    [0, `✗ ${A}: none now: remove its row of starts-git.approved.json`],
  ])("is refused below it, at %i, so each step down is kept", (many, line) => {
    // Act
    const { exit, lines } = judged(uses(A, many, "name"), listOf([A, 3]));

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(line);
  });

  it("is refused where the file isn't there", () => {
    // Act
    const { lines } = judged([], listOf(["packages/a/bin/gone.ts", 1]));

    // Assert
    expect(lines[0]).toBe(
      "✗ packages/a/bin/gone.ts: not there now: remove its row of starts-git.approved.json",
    );
  });
});
