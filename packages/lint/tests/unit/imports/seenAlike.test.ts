import { describe, expect, it } from "vitest";
import { smellsPluginBy } from "#src/codeSmells/rules/smellsPlugin.ts";
import { boundariesPluginBy } from "#src/plugins/packageBoundaryPlugin.ts";
import { manifestsOf } from "#tests/helpers/manifests.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { AT, filesIn } from "#tests/helpers/sourceFiles.ts";

/**
 * The two rules that ask where an import goes, each case written by dots and by name (slice-051, Design 4): they find the same in both. Tried
 * through their plugins, so how a rule is told of its package is its own affair.
 */

const FILES = filesIn(AT, {
  "src/index.ts": 'export { dealt } from "#src/game/deal.ts";\nexport * from "./lobby/seat.ts";\n',
  "src/game/deal.ts": "export const dealt = 1;\nexport const inner = 2;\n",
  "src/lobby/seat.ts": 'export { taken } from "#src/lobby/taken.ts";\n',
  "src/lobby/taken.ts": "export const taken = 3;\n",
  "tests/helpers/deal.ts": "export const dealt = 4;\n",
});
const manifestAt = manifestsOf({ [AT]: { name: "toy", exports: { ".": "./src/index.ts" } } });
const { rules: smells } = smellsPluginBy(manifestAt);
const { rules: boundaries } = boundariesPluginBy(manifestAt, FILES);
const folderReach = smells["folder-reach"];
const entryExported = boundaries["entry-exported-in-tests"];
if (folderReach === undefined || entryExported === undefined)
  throw new Error("a plugin has no rule of the name asked for");

const PLAY = `${AT}/src/game/play.ts`;
const TEST = `${AT}/tests/unit/play.test.ts`;

const REACH_LET_BY: readonly Allowed[] = [
  {
    name: "one file each of two folders, by name",
    filename: PLAY,
    code: 'import { a } from "#src/lobby/a.ts";\nimport { b } from "#src/table/b.ts";',
  },
  {
    name: "one file, by dots and by name",
    filename: PLAY,
    code: 'import { a } from "../lobby/a.ts";\nimport type { A } from "#src/lobby/a.ts";',
  },
  {
    name: "files of its own folder, by name",
    filename: PLAY,
    code: 'import { a } from "#src/game/a.ts";\nimport { b } from "#src/game/b.ts";',
  },
  {
    name: "folders of one name in `src` and `tests`",
    filename: TEST,
    code: 'import { a } from "#src/lobby/a.ts";\nimport { b } from "#tests/lobby/b.ts";',
  },
  {
    name: "a folder's entry re-exporting its files, by name",
    filename: PLAY,
    code: 'export { a } from "#src/lobby/a.ts";\nexport { b } from "#src/lobby/b.ts";',
  },
];
const two: Refused["errors"] = [
  { message: /two or more files/u, line: 1 },
  { message: /two or more files/u, line: 2 },
];
const REACH_REFUSED: readonly Refused[] = [
  {
    name: "two files of a folder, by dots",
    filename: PLAY,
    code: 'import { a } from "../lobby/a.ts";\nimport { b } from "../lobby/b.ts";',
    errors: two,
  },
  {
    name: "two files of a folder, by name",
    filename: PLAY,
    code: 'import { a } from "#src/lobby/a.ts";\nimport { b } from "#src/lobby/b.ts";',
    errors: two,
  },
  {
    name: "two files of a folder, one by dots and one by name",
    filename: PLAY,
    code: 'import { a } from "../lobby/a.ts";\nconst b = import("#src/lobby/b.ts");',
    errors: two,
  },
  {
    name: "two files of the helpers, by name",
    filename: TEST,
    code: 'import { a } from "#tests/helpers/a.ts";\nimport { b } from "#tests/helpers/b.ts";',
    errors: two,
  },
];

describe("folder-reach", () => {
  it.each(named(REACH_LET_BY))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(folderReach, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REACH_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(folderReach, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const ENTRY_LET_BY: readonly Allowed[] = [
  {
    name: "a name the entry doesn't have, by name",
    filename: TEST,
    code: 'import { inner } from "#src/game/deal.ts";',
  },
  {
    name: "the same name from the tests' own helpers, by name",
    filename: TEST,
    code: 'import { dealt } from "#tests/helpers/deal.ts";',
  },
  {
    name: "a file that isn't there, by name",
    filename: TEST,
    code: 'import { dealt } from "#src/game/gone.ts";',
  },
  {
    name: "the package's own source, by name",
    filename: PLAY,
    code: 'import { taken } from "#src/lobby/taken.ts";',
  },
];
const one = (says: RegExp): Refused["errors"] => [{ message: says, line: 1 }];
const ENTRY_REFUSED: readonly Refused[] = [
  {
    name: "a name the entry exports, by dots, the entry's own path by name",
    filename: TEST,
    code: 'import { dealt } from "../../src/game/deal.ts";',
    errors: one(/Import "dealt" through "toy"/u),
  },
  {
    name: "a name the entry exports, by name",
    filename: TEST,
    code: 'import { dealt } from "#src/game/deal.ts";',
    errors: one(/Import "dealt" through "toy"/u),
  },
  {
    name: "a name two files along from the entry, by dots",
    filename: TEST,
    code: 'import { taken } from "../../src/lobby/taken.ts";',
    errors: one(/Import "taken" through "toy"/u),
  },
  {
    name: "a name two files along from the entry, by name",
    filename: TEST,
    code: 'import type { taken } from "#src/lobby/taken.ts";',
    errors: one(/Import "taken" through "toy"/u),
  },
];

describe("entry-exported-in-tests", () => {
  it.each(named(ENTRY_LET_BY))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(entryExported, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(ENTRY_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(entryExported, each);

    // Assert
    expect(problem).toBeNull();
  });
});
