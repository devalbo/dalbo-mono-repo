/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/noPassThroughInTests.test.ts at 7ce6e0de0. */
import { tester } from "#tests/helpers/ruleTester.ts";
import { noPassThroughInTestsWith } from "#src/plugins/packageBoundaryPlugin.ts";
import { manifestsOf } from "#tests/helpers/manifests.ts";

/**
 * boundaries/no-pass-through-in-tests (src/plugins/packageBoundaryPlugin.ts),
 * through oxlint's own RuleTester, with the package folders stood in: a module under a package's
 * tests/ that only passes on other modules' names is refused.
 */

const IDS = "/repo/packages/foundation/ids";
const manifestAt = manifestsOf({ "/repo": {}, [IDS]: {} });

const IN_TESTS = `${IDS}/tests/fixtures/kit.ts`;
const MESSAGE = /declares something of its own/u;

tester.run("no-pass-through-in-tests", noPassThroughInTestsWith(manifestAt), {
  valid: [
    {
      name: "a fixture that declares something of its own",
      code: 'import { make } from "../../src/make.ts";\nexport const made = make();\nexport { make };',
      filename: IN_TESTS,
    },
    {
      name: "a test",
      code: 'import { it } from "vitest";\nit("runs", () => undefined);',
      filename: `${IDS}/tests/run.test.ts`,
    },
    {
      name: "a setup module that only imports",
      code: 'import "@testing-library/jest-dom/vitest";',
      filename: `${IDS}/tests/setup.ts`,
    },
    {
      name: "a package's entry, outside its tests/",
      code: 'export * from "./keys.ts";',
      filename: `${IDS}/src/index.ts`,
    },
    {
      name: "a module outside every package",
      code: 'export * from "./keys.ts";',
      filename: "/elsewhere/tests/kit.ts",
    },
  ],
  invalid: [
    {
      name: "a kit of the package's own modules",
      code: 'export * from "../../src/keys.ts";\nexport type { Key } from "../../src/key.ts";',
      filename: IN_TESTS,
      errors: [{ message: MESSAGE }],
    },
    {
      name: "a module passing on other packages' names",
      code: 'export { roomRefusalOf } from "@scope/game-types";\nexport * as room from "@scope/room";',
      filename: IN_TESTS,
      errors: [{ message: MESSAGE }],
    },
    {
      name: "names imported, then exported",
      code: 'import { make } from "@scope/make";\nimport other from "./other.ts";\nexport { make };\nexport default other;',
      filename: IN_TESTS,
      errors: [{ message: MESSAGE }],
    },
  ],
});
