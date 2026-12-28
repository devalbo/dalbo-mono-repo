import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { fileTextSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { configConventionsRun } from "#src/convention/conventionCommand.ts";
import { moonRunner } from "#src/convention/moonRunner.ts";
import { filesOf, fixtureAt, listing } from "#tests/helpers/fixtures.ts";

/**
 * config-by-convention over its fixture, a repo that isn't ours: its packages in folders of other names, its tasks by moon
 * (slice-023f). What moon says of it was kept from the real one, `moon query projects` in a copy, 2026-12-24, since moon
 * asks git, and no test runs git.
 */

const ROOT = fixtureAt("config-conventions");
const KEPT = fileTextSchema.parse(readFileSync(join(ROOT, "moon-query-projects.json"), "utf8"));

/** The one approved is counted too; tests that nothing runs, and a name that isn't there, may have no row, so none's asked for. */
const COUNTED = [
  { of: "names", in: "tools/plane", many: 1, needsApproval: false },
  { of: "task/types", in: "tools/file", many: 1, needsApproval: true },
  { of: "task/types", in: "tools/plane", many: 1, needsApproval: true },
  { of: "tests", in: "apps/web/shop", many: 1, needsApproval: false },
  { of: "tests", in: "tools/plane", many: 1, needsApproval: false },
  { of: "tsconfig/extends", in: "tools/plane", many: 1, needsApproval: true },
  { of: "tsconfig/include", in: "tools/file", many: 1, needsApproval: true },
  { of: "tsconfig/noImplicitAny", in: "tools/saw", many: 1, needsApproval: true },
  { of: "tsconfig/target", in: "tools/saw", many: 1, needsApproval: true },
];

describe("config-by-convention over its fixture", () => {
  it("names each kind of difference, and the row nothing needs, and lets by the one approved", () => {
    // Act
    const answer = configConventionsRun([ROOT], {
      portsAt: listing(...filesOf("config-conventions")),
      runners: [
        {
          name: shownWords("moon"),
          runner: moonRunner({ isIn: () => true, projects: () => KEPT }),
        },
      ],
      writeList: () => {
        throw new Error("the check writes no list");
      },
    });

    // Assert
    expect(answer).toStrictEqual({
      exit: 1,
      lines: [
        '✗ tools/file/tsconfig.json: includes ["src"], not every package\'s ["src","tests"]',
        "✗ tools/plane/tsconfig.json: extends none of the shared files",
        "✗ tools/saw/tsconfig.json: turns noImplicitAny off, which strict holds on",
        '✗ tools/plane/package.json: its "imports" has no "#tests/*.ts": "./tests/*.ts"',
        "✗ tools/plane: has no types task, which every package has",
        "✗ tools/file: its types task runs `check --all . (its failure is let by)`, not the rest's `check --all .`",
        "✗ apps/web/shop/tests/till.spec.ts: no run reads it, since a test's name here ends in .test.ts",
        "✗ tools/plane/tests/slow: nothing runs it, since tools/plane has no slow task",
        "✗ config-conventions.approved.json approves tools/file having no types, and it doesn't differ there any more: take its row out",
        "  not judged: old: kept as it was",
        "config-by-convention ✗: 8 refused, 1 no longer needed, of 4 packages",
      ],
      counts: COUNTED,
    });
  });
});
