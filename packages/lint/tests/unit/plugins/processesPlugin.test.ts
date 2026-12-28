/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/processesPlugin.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { noChildProcess } from "#src/plugins/processesPlugin.ts";

/**
 * The "processes" lint rule (src/plugins/processesPlugin.ts; slice-023d), through oxlint's own
 * `RuleTester`: node:child_process refused everywhere but a package's bin/ and two files.
 * Each case is a Vitest test.
 */

const ELSEWHERE = "/repo/packages/lint/src/repo/docLinks.ts";

const ALLOWED: readonly Allowed[] = [
  {
    name: "a file of a package's bin/, in a folder there",
    code: 'import { spawnSync } from "node:child_process";',
    filename: "/repo/packages/vitest-preset/bin/quick/ran.ts",
  },
  {
    name: "dalbo's adapter for Node",
    code: 'import { spawn } from "node:child_process";',
    filename: "/repo/packages/dalbo/src/adapters/node.ts",
  },
  {
    name: "the hold on a test's programs, by its path in Windows",
    code: 'import { spawn } from "node:child_process";',
    filename: String.raw`C:\repo\packages\vitest-preset\src\inTests\programLimitHeld.ts`,
  },
  {
    name: "another of Node's modules, and an import with no module named",
    code: 'import { join } from "node:path";\nexport const x = 1;\nexport { x as y };',
    filename: ELSEWHERE,
  },
  {
    name: "a dynamic import of a computed name",
    code: 'const name = "node:path";\nexport const m = await import(name);',
    filename: ELSEWHERE,
  },
];

const REFUSED: readonly Refused[] = [
  {
    name: "an import of node:child_process",
    code: 'import { spawnSync } from "node:child_process";',
    filename: ELSEWHERE,
    errors: [{ message: /handed in as a port/u }],
  },
  {
    name: "an import of it without Node's prefix",
    code: 'import { spawn } from "child_process";',
    filename: ELSEWHERE,
    errors: [{ message: /never by node:child_process/u }],
  },
  {
    name: "a re-export of it, named or whole",
    code: 'export { spawn } from "node:child_process";\nexport * from "child_process";',
    filename: ELSEWHERE,
    errors: [{ message: /Start a program from/u }, { message: /Start a program from/u }],
  },
  {
    name: "a dynamic import of it",
    code: 'export const m = await import("node:child_process");',
    filename: String.raw`C:\repo\packages\dalbo\src\bin\x.ts`,
    errors: [{ message: /Start a program from/u }],
  },
];

describe("no-child-process", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noChildProcess, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noChildProcess, each);

    // Assert
    expect(problem).toBeNull();
  });
});
