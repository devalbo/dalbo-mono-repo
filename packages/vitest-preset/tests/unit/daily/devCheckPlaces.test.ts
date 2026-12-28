import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { DevCheckFiles } from "#src/daily/devCheckFiles.ts";
import { changed, OURS, saidOf } from "./asked.ts";

/** DEVCHECK-05 (slice-038a): a package that loses a check, by its tag or its task, or gains one, is found by both names. */

const DALBO = "packages/dalbo/moon.yml";
const FACTS = "packages/facts/moon.yml";
const without = (gone: typeof DALBO | typeof FACTS | "dev-checks.json"): DevCheckFiles =>
  Object.fromEntries(Object.entries(OURS).filter(([file]) => file !== gone));

const keptSchema = z.record(z.string(), z.array(z.string()));
const keptIn = (files: DevCheckFiles) =>
  keptSchema.parse(JSON.parse(files["dev-checks.json"] ?? ""));
/** Our files, with dev-checks.json written anew. */
const kept = (
  anew: (was: ReturnType<typeof keptIn>) => ReturnType<typeof keptIn>,
): DevCheckFiles => ({
  ...OURS,
  "dev-checks.json": JSON.stringify(anew(keptIn(OURS))),
});

/** What every package tagged `library` or `tool` is given. */
const GIVEN = ["coverage", "lint", "quick-unit", "typecheck"];

describe("where each check runs", () => {
  // Its own `property` only adds inputs to what the tag brings: moon keeps it with no command, does nothing, and passes.
  it("has lost one where a package's tag is gone, though its own file still names the task", () => {
    // Assert
    expect(OURS[DALBO]).toMatch(/^ {2}property:$/mu);

    // Act, Assert
    expect(saidOf(changed(DALBO, 'tags: ["tool", "property"]', 'tags: ["tool"]'))).toContain(
      "runs-elsewhere property dalbo gone",
    );
  });

  it("has lost one where the tag is misspelt", () => {
    // Act, Assert
    expect(
      saidOf(changed(DALBO, 'tags: ["tool", "property"]', 'tags: ["tool", "properties"]')),
    ).toContain("runs-elsewhere property dalbo gone");
  });

  it("has lost all a package was given, where its tag or its file is gone", () => {
    // Arrange
    const gone = GIVEN.map((check) => `runs-elsewhere ${check} facts gone`);

    // Act, Assert
    expect(saidOf(changed(FACTS, 'tags: ["library"]', "tags: []"))).toEqual(gone);
    expect(saidOf(without(FACTS))).toEqual(gone);
  });

  it("has lost one a package excludes", () => {
    // Arrange
    const text = `${OURS[FACTS] ?? ""}workspace:\n  inheritedTasks:\n    exclude: ["lint"]\n`;

    // Act, Assert
    expect(saidOf({ ...OURS, [FACTS]: text })).toEqual(["runs-elsewhere lint facts gone"]);
  });

  it("has lost those a package no longer includes", () => {
    // Arrange
    const text = `${OURS[FACTS] ?? ""}workspace:\n  inheritedTasks:\n    include: ["lint"]\n`;

    // Act, Assert
    expect(saidOf({ ...OURS, [FACTS]: text })).toEqual(
      GIVEN.filter((check) => check !== "lint").map(
        (check) => `runs-elsewhere ${check} facts gone`,
      ),
    );
  });
});

describe("where each check runs, by its file", () => {
  it("has a new one where a package has a tag more, a task more, or excludes one no longer", () => {
    // Act, Assert
    expect(saidOf(changed(FACTS, '["library"]', '["library", "property"]'))).toEqual([
      "runs-elsewhere property facts new",
    ]);

    // Arrange
    const text = `${OURS[FACTS] ?? ""}tasks:\n  test-tags:\n    command: "vitest"\n`;

    // Act, Assert
    expect(saidOf({ ...OURS, [FACTS]: text })).toEqual(["runs-elsewhere test-tags facts new"]);
    expect(saidOf(changed("packages/store-tests/moon.yml", ', "quick-unit"', ""))).toEqual([
      "runs-elsewhere quick-unit store-tests new",
    ]);
  });

  it("has every one of a new package's, and the root's own as root", () => {
    // Arrange
    const files = { ...OURS, "packages/planted/moon.yml": 'tags: ["library"]\nlayer: "library"\n' };

    // Act, Assert
    expect(saidOf(files)).toEqual(GIVEN.map((check) => `runs-elsewhere ${check} planted new`));

    // Arrange
    const root = changed("moon.yml", "\ntasks:\n", '\ntasks:\n  coverage:\n    command: "a"\n');

    // Act, Assert
    expect(saidOf(root)).toEqual(["runs-elsewhere coverage root new"]);
  });
});

describe("where each check runs, held to dev-checks.json", () => {
  it("is held to dev-checks.json, whichever of the two was changed", () => {
    // Arrange
    const files = kept((was) => ({ ...was, "test-tags": ["dalbo", "facts"] }));

    // Act, Assert
    expect(saidOf(files)).toEqual(["runs-elsewhere test-tags facts gone"]);
  });

  it("is all new where dev-checks.json says nothing", () => {
    // Act
    const said = saidOf({ ...OURS, "dev-checks.json": "{}" });

    // Assert
    expect(said).toContain("runs-elsewhere typecheck brands new");
    expect(said).toContain("runs-elsewhere secrets-scan root new");
  });

  it("is refused where dev-checks.json is gone, or names what isn't a check", () => {
    // Act, Assert
    expect(() => saidOf(without("dev-checks.json"))).toThrow();
    expect(() => saidOf(kept((was) => ({ ...was, planted: ["dalbo"] })))).toThrow();
  });
});

describe("a check that runs in no package", () => {
  // The file written again after a tag is lost agrees with moon's files, and would hide it (cl-rp1/422#1).
  it("is said, though dev-checks.json has been written again without it", () => {
    // Arrange
    const { property: _gone, ...rest } = keptIn(OURS);
    const files = changed(DALBO, 'tags: ["tool", "property"]', 'tags: ["tool"]');

    // Act, Assert
    expect(saidOf({ ...files, "dev-checks.json": JSON.stringify(rest) })).toEqual([
      "no-task property",
    ]);
  });

  it("is said where its one task is turned to nothing, by moon's word for it", () => {
    // Arrange
    const files = changed(
      "moon.yml",
      '  sizes:\n    command: "node"',
      '  sizes:\n    command: "noop"',
    );

    // Act, Assert
    expect(saidOf(files)).toEqual(["no-task sizes", "runs-elsewhere sizes root gone"]);
  });
});

describe("a moon file written another way", () => {
  // Read right, or refused, and never taken for fewer than there are.
  it.each([
    ["tags a line each", "tags:\n  - tool\n  - property", []],
    [
      "a tag in a comment",
      'tags: ["tool"] # "property"',
      ["no-task property", "runs-elsewhere property dalbo gone"],
    ],
  ])("is never read as well, unless it is: %s", (_name, tags, right) => {
    // Arrange
    const files = changed(DALBO, 'tags: ["tool", "property"]', tags);

    // Act
    const said = (() => {
      try {
        return saidOf(files);
      } catch {
        return "refused";
      }
    })();

    // Assert
    expect(["refused", right]).toContainEqual(said);
  });
});

/** Each takes `lint` from a package as moon reads it (tried, 2026-12-23), and passes the format check. */
describe("a package that loses a check in a form of moon's that's seldom written", () => {
  const BRANDS = "packages/brands/moon.yml";
  it.each([
    [
      "a comment after `workspace:`",
      'workspace: # why\n  inheritedTasks:\n    exclude: ["lint"]\n',
    ],
    ["all of it on one line", 'workspace: { inheritedTasks: { exclude: ["lint"] } }\n'],
    ["half of it on one line", 'workspace:\n  inheritedTasks: { exclude: ["lint"] }\n'],
    ["a comment after `tasks:`", 'tasks: # why\n  lint:\n    command: "noop"\n'],
    ["a comment after the task's name", 'tasks:\n  lint: # why\n    command: "noop"\n'],
    ["a task on one line", 'tasks:\n  lint: { command: "noop" }\n'],
    ["a comment after noop", "tasks:\n  lint:\n    command: noop # why\n"],
    ["noop in a list", 'tasks:\n  lint:\n    command: ["noop"]\n'],
  ])("has it said, or the file refused: %s", (_name, more) => {
    // Act
    const said = (() => {
      try {
        return saidOf({ ...OURS, [BRANDS]: `${OURS[BRANDS] ?? ""}${more}` });
      } catch {
        return ["refused"];
      }
    })();

    // Assert
    expect(["refused", "runs-elsewhere lint brands gone"]).toContain(said[0]);
  });
});

/** What a file says, or that it's refused: either is a check not lost unseen. */
const saidOrRefused = (files: DevCheckFiles) => {
  try {
    return saidOf(files);
  } catch {
    return ["refused"];
  }
};

// moon has `exclusions`, which the root hasn't, in no package after any of these, does nothing for it, and passes (cl-rp1/443#1, cl-rv1/442#1).
describe("a task every package is given, turned to nothing where it's shared", () => {
  const SHARED = ".moon/tasks/checks.yml";
  const SHARED_ONE = '  coverage:\n    command: "vitest"\n';
  it.each([
    ["made noop", '  coverage:\n    command: "noop"\n'],
    ["with its command gone", "  coverage:\n"],
    ["made noop with words after it", '  coverage:\n    command: "noop now"\n'],
  ])("is gone from them all: %s", (_name, now) => {
    // Act
    const said = saidOf(changed(SHARED, SHARED_ONE, now));

    // Assert
    expect(said).toContain("no-task coverage");
    expect(said).toContain("runs-elsewhere coverage brands gone");
    expect(said).toContain("runs-elsewhere coverage dalbo gone");
  });

  it("is a package's still, where it has a command of its own", () => {
    // Arrange
    const files = changed(
      SHARED,
      '  lint:\n    command: "oxlint"\n',
      '  lint:\n    command: "noop"\n',
    );
    const own = `${OURS[FACTS] ?? ""}tasks:\n  lint:\n    command: "oxlint"\n`;

    // Act
    const said = saidOf({ ...files, [FACTS]: own });

    // Assert
    expect(said).toContain("runs-elsewhere lint brands gone");
    expect(said).not.toContain("runs-elsewhere lint facts gone");
  });

  it("is gone from one package alone, its own made noop with words after it", () => {
    // Arrange
    const own = `${OURS[FACTS] ?? ""}tasks:\n  lint:\n    command: "noop now"\n`;

    // Act, Assert
    expect(saidOf({ ...OURS, [FACTS]: own })).toEqual(["runs-elsewhere lint facts gone"]);
  });
});

describe("a package or a file that moon would pass by", () => {
  it("is said, or refused, where moon's workspace leaves the package out", () => {
    // Arrange
    const files = changed(
      ".moon/workspace.yml",
      '    - "packages/*"\n',
      '    - "packages/*"\n    - "!packages/brands"\n',
    );

    // Act, Assert
    expect(["refused", "runs-elsewhere coverage brands gone"]).toContain(saidOrRefused(files)[0]);
  });

  it("is refused in the root's own file as in a package's", () => {
    // Act, Assert
    expect(() => saidOf(changed("moon.yml", "\ntasks:\n", "\ntasks: # why\n"))).toThrow(
      "moon.yml has",
    );
  });
});
