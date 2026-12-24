/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/processesPlugin.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { RuleTester } from "oxlint/plugins-dev";
import { noChildProcess } from "#src/lint/processesPlugin.ts";

/**
 * The "processes" lint rule (src/lint/processesPlugin.ts; roadmap slice-197), through oxlint's own
 * `RuleTester`: node:child_process refused everywhere but the processes package's spawning file.
 * Each case is a Vitest test.
 */

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

const ELSEWHERE = "/repo/sites/setup/src/bin/nodeProcesses.ts";

tester.run("no-child-process", noChildProcess, {
  valid: [
    {
      name: "the processes package's own spawning file",
      code: 'import { spawnSync } from "node:child_process";',
      filename: "/repo/packages/foundation/processes/src/spawning.ts",
    },
    {
      name: "the processes package's supervisor's entry",
      code: 'import { spawn } from "node:child_process";',
      filename: "/repo/packages/foundation/processes/src/supervise.ts",
    },
    {
      name: "the processes package, imported anywhere",
      code: 'import { run } from "@brute-force-games/processes";',
      filename: ELSEWHERE,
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
  ],
  invalid: [
    {
      name: "an import of node:child_process",
      code: 'import { spawnSync } from "node:child_process";',
      filename: ELSEWHERE,
      errors: [{ message: /through @brute-force-games\/processes/u }],
    },
    {
      name: "an import of it without Node's prefix",
      code: 'import { spawn } from "child_process";',
      filename: ELSEWHERE,
      errors: [{ message: /never node:child_process/u }],
    },
    {
      name: "a re-export of it, named or whole",
      code: 'export { spawn } from "node:child_process";\nexport * from "child_process";',
      filename: ELSEWHERE,
      errors: [{ message: /roadmap slice-197/u }, { message: /roadmap slice-197/u }],
    },
    {
      name: "a dynamic import of it",
      code: 'export const m = await import("node:child_process");',
      filename: String.raw`C:\repo\tooling\scripts\bin\x.ts`,
      errors: [{ message: /roadmap slice-197/u }],
    },
  ],
});
