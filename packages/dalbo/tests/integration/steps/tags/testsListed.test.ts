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
import { dalboAt } from "#tests/helpers/realDalbo.ts";

/**
 * DAILY-05 (slice-031e): `pnpm tests:list` says every test a real run has, an Outline and an `it.each` a row each, and
 * runs none. On a repo of two small packages, since a real run of this one's is every kind of test there is.
 */

const HERE = realpathSync(import.meta.dirname);
const REPO = HERE.slice(0, HERE.indexOf("/packages/"));
const LISTS = filePathSchema.parse(join(REPO, "packages/vitest-preset/bin/testsList.ts"));
const VITEST = filePathSchema.parse(join(REPO, "node_modules/vitest/vitest.mjs"));

/** As pnpm gives a script its path. */
const { PATH = "" } = process.env;
const ENV = { PATH: `${join(REPO, "node_modules/.bin")}:${PATH}` };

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
type Path = z.input<typeof filePathSchema>;
type FilesMade = Readonly<Record<Path, Parameters<typeof writeFileSync>[1]>>;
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
const CONFIGS: Readonly<Record<"unit" | "scenarios", readonly Path[]>> = {
  unit: ["packages/one/vitest.config.ts", "packages/two/vitest.config.ts"],
  scenarios: ["packages/two/vitest.scenarios.config.ts"],
};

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

/** A real run's tests of a config, each file with its own, as the list prints them. */
const reallyRun = async (root: FilePath, config: Path) => {
  const report = join(root, `${config.replaceAll("/", "-")}.json`);
  const at = filePathSchema.parse(join(root, dirname(config)));
  const args = ["run", "--config", join(root, config), "--reporter=json", `--outputFile=${report}`];
  const { code, stderr } = await dalboAt(VITEST, at, args, ENV);
  if (code !== 0) throw new Error(`${config} failed: ${stderr}`);
  return reportSchema
    .parse(JSON.parse(readFileSync(report, "utf8")))
    .testResults.flatMap(({ name, assertionResults }) => [
      `${name.replace(`${root}/`, "")}: ${assertionResults.length}`,
      ...assertionResults.map(({ fullName }) => `  ${fullName}`),
    ]);
};

/** Every test a real run of `configs` has, one config after another. */
const allRun = async (root: FilePath, configs: readonly Path[]) => {
  const runs: Awaited<ReturnType<typeof reallyRun>>[] = [];
  for (const config of configs) {
    const ran = await reallyRun(root, config);
    runs.push(ran);
  }
  return runs.flat();
};

describe("pnpm tests:list", { timeout: 60_000 }, () => {
  it("says each test a real run has, a row of an Outline or an each its own, and runs none", async () => {
    // Arrange
    const root = made(FILES);

    // Act
    const { code, stdout } = await dalboAt(LISTS, root, [root], ENV);

    // Assert
    const list = stdout.split("\n");
    expect({ code, ran: existsSync(join(root, "ran.txt")) }).toStrictEqual({ code: 0, ran: false });

    // Act
    const unit = await allRun(root, CONFIGS.unit);
    const scenarios = await allRun(root, CONFIGS.scenarios);

    // Assert
    expect(readFileSync(join(root, "ran.txt"), "utf8").split("\n")).toHaveLength(12 + 1);
    expect(list.slice(0, unit.length + 1)).toStrictEqual(["## unit: 9", ...unit]);
    const from = list.indexOf("## scenarios: 4");
    expect(list.slice(from + 1, from + 1 + scenarios.length)).toStrictEqual(scenarios);
    expect(scenarios).toHaveLength(1 + 4);
  });

  it("lists nothing and fails where a file doesn't load, naming it", async () => {
    // Arrange
    const root = made({ ...FILES, "packages/one/broken.test.ts": `import "./not-there.ts";\n` });

    // Act
    const { code, stdout } = await dalboAt(LISTS, root, [root], ENV);

    // Assert
    expect(code).toBe(1);
    expect(stdout).toMatch(/^unit: .*packages\/one\/broken\.test\.ts didn't load: .*\n$/u);
  });
});
