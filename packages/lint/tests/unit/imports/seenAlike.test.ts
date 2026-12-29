import { describe, expect, it } from "vitest";
import { boundariesPluginBy } from "#src/plugins/packageBoundaryPlugin.ts";
import { manifestsOf } from "#tests/helpers/manifests.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { AT, filesIn } from "#tests/helpers/sourceFiles.ts";

/**
 * The rule that asks where an import goes, each case written by dots and by name (slice-051, Design 4): it finds the same in both. Tried
 * through its plugin, so how a rule is told of its package is its own affair.
 */

const FILES = filesIn(AT, {
  "src/index.ts": 'export { dealt } from "#src/game/deal.ts";\nexport * from "./lobby/seat.ts";\n',
  "src/game/deal.ts": "export const dealt = 1;\nexport const inner = 2;\n",
  "src/lobby/seat.ts": 'export { taken } from "#src/lobby/taken.ts";\n',
  "src/lobby/taken.ts": "export const taken = 3;\n",
  "tests/helpers/deal.ts": "export const dealt = 4;\n",
});
const manifestAt = manifestsOf({ [AT]: { name: "toy", exports: { ".": "./src/index.ts" } } });
const { rules: boundaries } = boundariesPluginBy(manifestAt, FILES);
const entryExported = boundaries["entry-exported-in-tests"];
if (entryExported === undefined) throw new Error("a plugin has no rule of the name asked for");

const PLAY = `${AT}/src/game/play.ts`;
const TEST = `${AT}/tests/unit/play.test.ts`;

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
