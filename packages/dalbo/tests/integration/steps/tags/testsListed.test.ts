import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { type Tool, type ToolArg, toolArgSchema, toolSchema } from "#src/adapters/ports.ts";

/**
 * DAILY-05 (slice-031e): `pnpm tests:list` says every test a real run has, an Outline and an `it.each` a row each, and
 * runs none. On a repo of two small packages, since a real run of this one's is every kind of test there is.
 */

const HERE = realpathSync(import.meta.dirname);
const REPO = HERE.slice(0, HERE.indexOf("/packages/"));
const LISTS = join(REPO, "packages/vitest-preset/bin/testsList.ts");
const VITEST = toolSchema.parse(join(REPO, "node_modules/.bin/vitest"));
const NODE = toolSchema.parse(process.execPath);
const argsOf = (...args: readonly z.input<typeof toolArgSchema>[]) =>
  z.array(toolArgSchema).parse(args);

/** As pnpm gives a script its path. */
const ENV = { ...process.env, PATH: `${dirname(VITEST)}:${process.env["PATH"] ?? ""}` };

const reportSchema = z.object({
  testResults: z.array(
    z.object({
      name: defaultBranded("ListedFile", z.string()).schema(),
      assertionResults: z.array(
        z.object({
          fullName: defaultBranded("ListedTest", z.string()).schema(),
          status: defaultBranded("ListedStatus", z.string()).schema(),
        }),
      ),
    }),
  ),
});

/** Each body leaves a line in `ran.txt`, so a listing that ran one is seen. */
const RAN = `import { appendFileSync } from "node:fs";
export const ran = () => appendFileSync(new URL("../../ran.txt", import.meta.url), "ran\\n");
`;
const UNIT = `import { describe, expect, it } from "vitest";
import { ran } from "./ran.ts";
const contract = (name) => describe(name, () => { it("keeps", ran); it("lists", ran); });
contract("one store"); contract("another store");
describe("rows", () => { it.each([1, 2, 3])("row %i", ran); });
it.skip("never run", ran);
`;
const FEATURE = `Feature: a listed feature
  Scenario: by itself
    Given it's run

  Scenario Outline: a row each, <word>
    Given it's run

    Examples:
      | word |
      | one  |
      | two  |
      | six  |
`;
const STEPS = `import { Given } from "quickpickle";
import { ran } from "./ran.ts";
Given("it's run", ran);
`;
type FilesMade = Readonly<
  Record<z.input<typeof filePathSchema>, Parameters<typeof writeFileSync>[1]>
>;
const FILES: FilesMade = {
  "package.json": `{ "type": "module" }`,
  "packages/one/ran.ts": RAN,
  "packages/one/vitest.config.ts": `export default { test: { include: ["*.test.ts"] } };`,
  "packages/one/one.test.ts": UNIT,
  "packages/two/ran.ts": RAN,
  "packages/two/vitest.config.ts": `export default { test: { include: ["*.test.ts"] } };`,
  "packages/two/two.test.ts": `import { it } from "vitest";\nimport { ran } from "./ran.ts";\nit("alone", ran);\n`,
  "packages/two/steps.ts": STEPS,
  "packages/two/vitest.scenarios.config.ts": `import { quickpickle } from "quickpickle";
export default { plugins: [quickpickle()], test: { include: ["*.feature"], setupFiles: ["steps.ts"] } };`,
  "packages/two/listed.feature": FEATURE,
};
const CONFIGS = {
  unit: ["packages/one/vitest.config.ts", "packages/two/vitest.config.ts"],
  scenarios: ["packages/two/vitest.scenarios.config.ts"],
} as const;

const made = (files: FilesMade): FilePath => {
  const root = filePathSchema.parse(realpathSync(tempFolder("dalbo-tests-listed-")));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  symlinkSync(join(REPO, "node_modules"), join(root, "node_modules"));
  for (const name of ["one", "two"]) {
    symlinkSync(
      join(REPO, "packages/dalbo/node_modules"),
      join(root, "packages", name, "node_modules"),
    );
  }
  return root;
};

const run = (tool: Tool, args: readonly ToolArg[], cwd: FilePath) =>
  String(execFileSync(tool, args, { cwd, env: ENV }));

/** A real run's tests of a config, each file with its own, as the list prints them. */
const reallyRun = (root: FilePath, config: (typeof CONFIGS)[keyof typeof CONFIGS][number]) => {
  const report = join(root, `${config.replaceAll("/", "-")}.json`);
  const at = filePathSchema.parse(join(root, dirname(config)));
  run(
    VITEST,
    argsOf("run", "--config", join(root, config), "--reporter=json", `--outputFile=${report}`),
    at,
  );
  return reportSchema
    .parse(JSON.parse(readFileSync(report, "utf8")))
    .testResults.flatMap(({ name, assertionResults }) => [
      `${name.replace(`${root}/`, "")}: ${assertionResults.length}`,
      ...assertionResults.map(({ fullName }) => `  ${fullName}`),
    ]);
};

describe("pnpm tests:list", { timeout: 60_000 }, () => {
  it("says each test a real run has, a row of an Outline or an each its own, and runs none", () => {
    const root = made(FILES);
    const list = run(NODE, argsOf(LISTS, root), root).split("\n");
    expect(existsSync(join(root, "ran.txt"))).toBe(false);
    const unit = CONFIGS.unit.flatMap((config) => reallyRun(root, config));
    const scenarios = CONFIGS.scenarios.flatMap((config) => reallyRun(root, config));
    expect(readFileSync(join(root, "ran.txt"), "utf8").split("\n")).toHaveLength(12 + 1);
    expect(list.slice(0, unit.length + 1)).toEqual(["## unit: 9", ...unit]);
    const from = list.indexOf("## scenarios: 4");
    expect(list.slice(from + 1, from + 1 + scenarios.length)).toEqual(scenarios);
    expect(scenarios).toHaveLength(1 + 4);
  });

  it("lists nothing and fails where a file doesn't load, naming it", () => {
    const root = made({ ...FILES, "packages/one/broken.test.ts": `import "./not-there.ts";\n` });
    const { status, stdout } = spawnSync(process.execPath, [LISTS, root], {
      encoding: "utf8",
      env: ENV,
    });
    expect(status).toBe(1);
    expect(stdout).toMatch(/^unit: .*packages\/one\/broken\.test\.ts didn't load: .*\n$/u);
  });
});
