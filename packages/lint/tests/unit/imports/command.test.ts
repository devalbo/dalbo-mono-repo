import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import { BY_NAME_USAGE, byNameRun } from "#src/imports/command.ts";
import { inConflict, portsOver } from "./given.ts";

const A = "packages/a/src/deep/a.ts";
const B = "packages/a/src/deep/b.ts";

describe("pnpm imports:by-name", () => {
  it("writes each file that has one, formats those together, and names what's left", () => {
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
    const { exit, lines } = byNameRun([], ports);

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

  it("writes none and formats none where there's none to write", () => {
    // Arrange
    const ports = portsOver({ [A]: 'import "#src/x.ts";' }, {});

    // Act
    const { exit, lines } = byNameRun([], ports);

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual(["0 imports written by name, in 0 files"]);
    expect(ports.format).not.toHaveBeenCalled();
  });
});

describe("pnpm imports:by-name, where it can't", () => {
  it("writes nothing with a file it can't read, naming it", () => {
    // Arrange
    const ports = portsOver({ [A]: 'import "../x.ts";', [B]: "<<<<<<< HEAD" }, {});

    // Act
    const { exit, lines } = byNameRun([], ports);

    // Assert
    expect(exit).toBe(2);
    expect(lines).toContain(`  ${B}`);
    expect(ports.writeText).not.toHaveBeenCalled();
  });

  it("says that the formatter couldn't", () => {
    // Arrange
    const ports = portsOver({ [A]: 'import "../x.ts";' }, { format: () => shownWords("no oxfmt") });

    // Act
    const { exit, lines } = byNameRun([], ports);

    // Assert
    expect(exit).toBe(2);
    expect(lines.at(-1)).toBe("✗ written, and not formatted: no oxfmt");
  });

  it("says that git couldn't list", () => {
    // Act
    const { exit } = byNameRun([], portsOver({}, { listPaths: () => null }));

    // Assert
    expect(exit).toBe(2);
  });

  it.each([[["--write"]], [["--settle", "a"]]])("has its usage for %j", (argv) => {
    // Act
    const run = byNameRun(argv, portsOver({}, {}));

    // Assert
    expect(run).toStrictEqual({ exit: 2, lines: [BY_NAME_USAGE] });
  });
});

describe("pnpm imports:by-name --settle", () => {
  it("settles one that only the names kept apart, and tells git", () => {
    // Arrange
    const versions = ['import "../x.ts";', 'import "#src/x.ts";', 'import "#src/x.ts";\nb;'];
    const ports = portsOver({}, { conflicts: () => [inConflict(A, versions)] });

    // Act
    const { exit, lines } = byNameRun(["--settle"], ports);

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual(["1 settled, and 0 left to settle by hand"]);
    expect(ports.writeText).toHaveBeenCalledExactlyOnceWith(A, 'import "#src/x.ts";\nb;\n');
    expect(ports.add).toHaveBeenCalledExactlyOnceWith(A);
  });

  it("marks a real one in its file, and leaves it to be added by hand", () => {
    // Arrange
    const ports = portsOver({}, { conflicts: () => [inConflict(A, ["a;", "b;", "c;"])] });

    // Act
    const { exit, lines } = byNameRun(["--settle"], ports);

    // Assert
    expect(exit).toBe(1);
    expect(lines.at(-1)).toBe(`  ${A}: a real one, marked in it`);
    expect(ports.writeText).toHaveBeenCalledExactlyOnceWith(A, "<<<<<<< b;\n");
    expect(ports.add).not.toHaveBeenCalled();
  });
});

describe("pnpm imports:by-name --settle, a file it lets be", () => {
  it.each([
    ["a version of it can't be read", inConflict(A, ["a;", "const = ;", "c;"]), "DOESNT_PARSE"],
    ["a side has none", { ...inConflict(A, ["a;", "b;", "c;"]), versions: null }, "no such file"],
  ])("is as git left it, and named: %s", (_what, conflict, said) => {
    // Arrange
    const ports = portsOver({}, { conflicts: () => [conflict] });

    // Act
    const { exit, lines } = byNameRun(["--settle"], ports);

    // Assert
    expect(exit).toBe(1);
    expect(lines.at(-1)).toContain(said);
    expect(ports.writeText).not.toHaveBeenCalled();
  });

  it("is none, with no merge stopped", () => {
    // Act
    const { exit, lines } = byNameRun(["--settle"], portsOver({}, {}));

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain("NO_MERGE");
  });
});
