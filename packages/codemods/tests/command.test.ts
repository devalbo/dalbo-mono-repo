import type { Project } from "ts-morph";
import { describe, expect, it } from "vitest";
import { renameExport, renameLocal, renameMember, renamePackage } from "#src/codemods/entry.ts";
import { commandExitCode, runCommand } from "#src/command.ts";
import type { CommandIo } from "#src/command.ts";
import { GREETING_FILES, inMemoryProject, textOf } from "./fixtures/inMemory.ts";

/** The codemod command (src/command.ts): one codemod over the workspace, a dry run unless told. */

const RENAME = ["--file", "/a/words.ts", "--from", "greeting", "--to", "salutation"];

/** What a run of the command said and refused, and the project it ran over. */
interface Ran {
  readonly lines: readonly Parameters<CommandIo["say"]>[0][];
  readonly refusals: readonly Parameters<CommandIo["refuse"]>[0][];
  readonly formatted: readonly Parameters<CommandIo["format"]>[0][];
  readonly project: Project;
  readonly io: CommandIo;
}

/** The command's outside, over the greeting files, run from the workspace's root. */
const ioOver = (): Ran => {
  const project = inMemoryProject(GREETING_FILES);
  const lines: string[] = [];
  const refusals: string[] = [];
  const formatted: Parameters<CommandIo["format"]>[0][] = [];
  const io: CommandIo = {
    project: () => project,
    workingFolder: "/",
    say: (line) => {
      lines.push(line);
    },
    refuse: (line) => {
      refusals.push(line);
    },
    format: (paths) => {
      formatted.push(paths);
    },
  };
  return { lines, refusals, formatted, project, io };
};

/** The command run with `argv`, over the greeting files. */
const ran = (argv: readonly string[]): Ran => {
  const outside = ioOver();
  runCommand(argv, outside.io);
  return outside;
};

describe("the codemod command", () => {
  it("says what a dry run would change, and saves nothing", () => {
    // Act
    const { lines, project } = ran(["rename-export", ...RENAME]);

    // Assert
    expect(lines).toStrictEqual([
      "rename-export would change 2 files",
      "  /a/words.ts",
      "  /b/use.ts",
    ]);
    expect(project.getSourceFileOrThrow("/a/words.ts").isSaved()).toBe(false);
  });

  it("saves what it changed with --write", () => {
    // Act
    const { lines, project } = ran(["rename-export", "--write", ...RENAME]);

    // Assert
    expect(lines[0]).toBe("rename-export changed 2 files");
    expect(textOf(project, "/a/words.ts")).toContain("export { salutation }");
  });

  it("reads a relative path from the folder it was run from, the repo's root", () => {
    // Act
    const { project } = ran([
      "rename-export",
      "--write",
      "--file",
      "a/words.ts",
      "--from",
      "greeting",
      "--to",
      "salutation",
    ]);

    // Assert
    expect(textOf(project, "/b/use.ts")).toContain("salutation.toUpperCase()");
  });

  it("refuses a name it has no codemod for, listing every codemod", () => {
    // Act, Assert
    expect(() => ran(["rename-everything"])).toThrow(
      `no codemod named rename-everything\nusage: codemod <name> [--write] [--name value]... (--write and --help anywhere)\n  rename-export: ${renameExport.summary}\n  rename-local: ${renameLocal.summary}\n  rename-member: ${renameMember.summary}\n  rename-package: ${renamePackage.summary}`,
    );
  });
});

describe("the codemod command, formatting what it saved", () => {
  it("formats nothing on a dry run, nor on a write that changed nothing", () => {
    // Act
    const dry = ran(["rename-export", ...RENAME]);
    const unchanged = ran([
      "rename-export",
      "--write",
      "--file",
      "/a/words.ts",
      "--from",
      "greeting",
      "--to",
      "greeting",
    ]);

    // Assert
    expect([dry.formatted, unchanged.formatted]).toStrictEqual([[], []]);
  });

  it("formats the files it saved, once", () => {
    // Act
    const { formatted } = ran(["rename-export", "--write", ...RENAME]);

    // Assert
    expect(formatted).toStrictEqual([["/a/words.ts", "/b/use.ts"]]);
  });
});

describe("the codemod command's exit code", () => {
  it("is 0 once it ran", () => {
    // Arrange
    const { io, refusals } = ioOver();

    // Act, Assert
    expect(commandExitCode(["rename-export", ...RENAME], io)).toBe(0);
    expect(refusals).toStrictEqual([]);
  });

  it("is 1 for a file the workspace doesn't hold, refused in one line naming it", () => {
    // Arrange
    const { io, refusals } = ioOver();

    // Act
    const code = commandExitCode(
      ["rename-export", "--file", "packages/nowhere.ts", "--from", "a", "--to", "b"],
      io,
    );

    // Assert
    expect(code).toBe(1);
    expect(refusals).toStrictEqual([
      "packages/nowhere.ts is no source file in the workspace (read as /packages/nowhere.ts)",
    ]);
  });
});

/** Where `--write` stands among the arguments: each place saves alike (slice-342). */
const WRITE_PLACES = [
  { place: "before the name", argv: ["--write", "rename-export", ...RENAME] },
  { place: "after the name", argv: ["rename-export", "--write", ...RENAME] },
  {
    place: "among the codemod's own",
    argv: ["rename-export", ...RENAME.slice(0, 2), "--write", ...RENAME.slice(2)],
  },
  { place: "last", argv: ["rename-export", ...RENAME, "--write"] },
];

describe("the codemod command, --write anywhere", () => {
  it.each(WRITE_PLACES)("saves with --write $place", ({ argv }) => {
    // Act
    const { lines, project } = ran(argv);

    // Assert
    expect(lines[0]).toBe("rename-export changed 2 files");
    expect(textOf(project, "/a/words.ts")).toContain("export { salutation }");
  });
});

/** Where `--help` stands among the arguments: each place says the usage alike (slice-342). */
const HELP_PLACES = [
  { place: "alone", argv: ["--help"] },
  { place: "after the name", argv: ["rename-export", "--help"] },
  { place: "last, with --write", argv: ["rename-export", "--write", ...RENAME, "--help"] },
];

describe("the codemod command, --help anywhere", () => {
  it.each(HELP_PLACES)("says the usage with --help $place, changing nothing", ({ argv }) => {
    // Act
    const { lines, project, formatted } = ran(argv);

    // Assert
    expect(lines).toStrictEqual([
      expect.stringContaining(
        `usage: codemod <name> [--write] [--name value]... (--write and --help anywhere)\n  rename-export: ${renameExport.summary}\n`,
      ),
    ]);
    expect({
      formatted,
      saved: textOf(project, "/a/words.ts").includes("salutation"),
    }).toStrictEqual({
      formatted: [],
      saved: false,
    });
  });
});
