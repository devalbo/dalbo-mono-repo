import { setImmediate } from "node:timers/promises";
import { shownWords } from "dalbo-brands";
import { VersionControlFailedError } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import { BY_NAME_USAGE, type ByNamePorts, byNameRun } from "#src/imports/command.ts";
import { inConflict, leftByGit, portsOver } from "./given.ts";
import type { Words } from "#tests/helpers/written.ts";

const A = "packages/a/src/deep/a.ts";
const B = "packages/a/src/deep/b.ts";
/** Three versions that differ by more than a name, and what they come to by name. */
const REAL = {
  base: 'import "../x.ts";',
  ours: 'import "../x.ts";\nb;',
  theirs: 'import "../x.ts";\nc;',
};
const MARKED = `<<<<<<< ours
import "#src/x.ts";
b;

=======
import "#src/x.ts";
c;

>>>>>>> theirs`;

describe("pnpm imports:by-name", () => {
  it("writes each file that has one, formats those together, and names what's left", async () => {
    // Arrange
    const files = {
      [A]: 'import "../x.ts";\nimport "../y.ts";\n',
      [B]: 'import "./a.ts";\nimport "../../../../root.ts";\n',
      "archive/a.ts": 'import "../x.ts";',
      "packages/a/README.md": 'import "../x.ts";',
      "packages/a/src/gone.ts": null,
    };
    const ports = portsOver(files, {});

    // Act
    const { exit, lines } = await byNameRun([], ports);

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual([
      "2 imports written by name, in 1 files",
      `  left: 1 in ${B}, with no name`,
    ]);
    expect(ports.writeText).toHaveBeenCalledExactlyOnceWith(
      A,
      'import "#src/x.ts";\nimport "#src/y.ts";\n',
    );
    expect(ports.format).toHaveBeenCalledExactlyOnceWith([A]);
  });

  it("writes none and formats none where there's none to write", async () => {
    // Arrange
    const ports = portsOver({ [A]: 'import "#src/x.ts";' }, {});

    // Act
    const { exit, lines } = await byNameRun([], ports);

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual(["0 imports written by name, in 0 files"]);
    expect(ports.format).not.toHaveBeenCalled();
  });
});

describe("pnpm imports:by-name, where it can't", () => {
  it("writes nothing with a file it can't read, naming it", async () => {
    // Arrange
    const ports = portsOver({ [A]: 'import "../x.ts";', [B]: "<<<<<<< HEAD" }, {});

    // Act
    const { exit, lines } = await byNameRun([], ports);

    // Assert
    expect(exit).toBe(2);
    expect(lines).toContain(`  ${B}`);
    expect(ports.writeText).not.toHaveBeenCalled();
  });

  it("says that the formatter couldn't", async () => {
    // Arrange
    const ports = portsOver({ [A]: 'import "../x.ts";' }, { format: () => shownWords("no oxfmt") });

    // Act
    const { exit, lines } = await byNameRun([], ports);

    // Assert
    expect(exit).toBe(2);
    expect(lines.at(-1)).toBe("✗ written, and not formatted: no oxfmt");
  });

  it("says that git couldn't list", async () => {
    // Act
    const { exit } = await byNameRun([], portsOver({}, { listPaths: () => Promise.resolve(null) }));

    // Assert
    expect(exit).toBe(2);
  });

  it.each([[["--write"]], [["--settle", "a"]]])("has its usage for %j", async (argv) => {
    // Act
    const run = await byNameRun(argv, portsOver({}, {}));

    // Assert
    expect(run).toStrictEqual({ exit: 2, lines: [BY_NAME_USAGE] });
  });
});

describe("pnpm imports:by-name --settle", () => {
  it("settles one that only the names kept apart, and tells git", async () => {
    // Arrange
    const versions = {
      base: 'import "../x.ts";',
      ours: 'import "#src/x.ts";',
      theirs: 'import "#src/x.ts";\nb;',
    };
    const files = { [A]: leftByGit(versions) };
    const ports = portsOver(files, { conflicts: () => Promise.resolve([inConflict(A, versions)]) });

    // Act
    const { exit, lines } = await byNameRun(["--settle"], ports);

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual(["1 settled, and 0 left to settle by hand"]);
    expect(ports.writeText).toHaveBeenCalledExactlyOnceWith(A, 'import "#src/x.ts";\nb;\n');
    expect(ports.add).toHaveBeenCalledExactlyOnceWith(A);
  });

  it("marks a real one in its file, and leaves it to be added by hand", async () => {
    // Arrange
    const ports = portsOver(
      { [A]: leftByGit(REAL) },
      { conflicts: () => Promise.resolve([inConflict(A, REAL)]) },
    );

    // Act
    const { exit, lines } = await byNameRun(["--settle"], ports);

    // Assert
    expect(exit).toBe(1);
    expect(lines.at(-1)).toBe(`  ${A}: a real one, marked in it`);
    expect(ports.writeText).toHaveBeenCalledExactlyOnceWith(A, MARKED);
    expect(ports.add).not.toHaveBeenCalled();
  });
});

describe("pnpm imports:by-name --settle, a file it lets be", () => {
  it.each([
    [
      "a version of it can't be read",
      inConflict(A, { base: "a;", ours: "const = ;", theirs: "c;" }),
      "DOESNT_PARSE",
    ],
    [
      "a side has none",
      { ...inConflict(A, { base: "a;", ours: "b;", theirs: "c;" }), versions: null },
      "no such file",
    ],
  ])("is as git left it, and named: %s", async (_what, conflict, said) => {
    // Arrange
    const ports = portsOver({}, { conflicts: () => Promise.resolve([conflict]) });

    // Act
    const { exit, lines } = await byNameRun(["--settle"], ports);

    // Assert
    expect(exit).toBe(1);
    expect(lines.at(-1)).toContain(said);
    expect(ports.writeText).not.toHaveBeenCalled();
  });

  it("is none, with no merge stopped", async () => {
    // Act
    const { exit, lines } = await byNameRun(["--settle"], portsOver({}, {}));

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain("NO_MERGE");
  });
});

describe("pnpm imports:by-name --settle, a file it's been run on or somebody has begun on", () => {
  it.each([
    ["settled by hand, whole", 'import "../x.ts";\nboth;'],
    ["settled by hand in part", [leftByGit(REAL), "one more;"].join("\n")],
    ["taken away by hand", null],
  ])("is as somebody has it, and named: %s", async (_what, now) => {
    // Arrange
    const ports = portsOver(
      { [A]: now },
      { conflicts: () => Promise.resolve([inConflict(A, REAL)]) },
    );

    // Act
    const { exit, lines } = await byNameRun(["--settle"], ports);

    // Assert
    expect(exit).toBe(1);
    expect(lines.at(-1)).toContain("changed since the merge stopped, so it's let be");
    expect(ports.writeText).not.toHaveBeenCalled();
    expect(ports.add).not.toHaveBeenCalled();
  });
});

describe("pnpm imports:by-name --settle, what it calls one it had settled or marked", () => {
  it("is no real one where it's by hand just what the script would make of it", async () => {
    // Arrange
    const named = {
      base: 'import "../x.ts";',
      ours: 'import "#src/x.ts";',
      theirs: 'import "../x.ts";\nc;',
    };
    const now = 'import "#src/x.ts";\nc;\n';
    const ports = portsOver(
      { [A]: now },
      { conflicts: () => Promise.resolve([inConflict(A, named)]) },
    );

    // Act
    const { lines } = await byNameRun(["--settle"], ports);

    // Assert
    expect(lines.at(-1)).toContain("changed since the merge stopped, so it's let be");
    expect(ports.writeText).not.toHaveBeenCalled();
  });

  it("is one it marked before, a second time", async () => {
    // Arrange
    const ports = portsOver(
      { [A]: MARKED },
      { conflicts: () => Promise.resolve([inConflict(A, REAL)]) },
    );

    // Act
    const { lines } = await byNameRun(["--settle"], ports);

    // Assert
    expect(lines.at(-1)).toBe(`  ${A}: a real one, marked in it already`);
    expect(ports.writeText).not.toHaveBeenCalled();
  });
});

describe("pnpm imports:by-name --settle, where version control can't", () => {
  it("ends 2 in its words, and lets a fault of our own through", async () => {
    // Arrange
    const ours = new TypeError("a fault of ours");
    const broke = new VersionControlFailedError(shownWords("it broke"));

    // Act
    const said = await byNameRun(
      ["--settle"],
      portsOver({}, { conflicts: () => Promise.reject(broke) }),
    );
    const fault = byNameRun(["--settle"], portsOver({}, { conflicts: () => Promise.reject(ours) }));

    // Assert
    expect(said).toStrictEqual({ exit: 2, lines: ["✗ it broke"] });
    await expect(fault).rejects.toBe(ours);
  });

  it("settles each after the one before, since saying so writes", async () => {
    // Arrange
    const same = { base: "a;", ours: "a;", theirs: "b;" };
    const going: Words[] = [];
    const add: ByNamePorts["add"] = async (file) => {
      going.push(`begun ${file}`);
      await setImmediate();
      going.push(`done ${file}`);
    };
    const files = { [A]: leftByGit(same), [B]: leftByGit(same) };
    const conflicts = () => Promise.resolve([inConflict(A, same), inConflict(B, same)]);

    // Act
    const { exit } = await byNameRun(["--settle"], portsOver(files, { conflicts, add }));

    // Assert
    expect(exit).toBe(0);
    expect(going).toStrictEqual([`begun ${A}`, `done ${A}`, `begun ${B}`, `done ${B}`]);
  });
});
