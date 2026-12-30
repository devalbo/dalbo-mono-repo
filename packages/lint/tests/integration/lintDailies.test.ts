import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { counted, freeText } from "dalbo-brands";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * `pnpm lint-dailies` (slice-023b) on a small repo that goes against a rule of each sort, by this repo's own settings: a
 * smell, a rule that needs types, the complexity plugin's, a layout rule, and one read in tests alone.
 */

const HERE = realpathSync(import.meta.dirname);
const REPO = HERE.slice(0, HERE.indexOf("/packages/"));
const LINT_DAILIES = join(REPO, "packages/lint/bin/lintDailies.ts");
const SETTINGS = "oxlint.dailies.config.ts";

const versionSchema = freeText("oxlint's version");
const packageSchema = z.object({ version: versionSchema });
const countsSchema = z.object({
  oxlintVersion: versionSchema,
  rulesRun: counted("the rules oxlint ran", z.int()),
  design: z.record(freeText("a rule"), z.json()),
  layoutTotal: counted("the layout rules' finds", z.int()),
});

const FOUR = "export const four = (a: 1, b: 2, c: 3, d: 4) => [a, b, c, d];\n";
/** Eleven ways through, and ten are the most: `minLines` at 0 is what has so short a function read. */
const TANGLED = `export const tangled = (n: unknown) => ${Array.from({ length: 11 }, (_none, at) => `n === ${at}`).join(" || ")};\n`;
const FILES = {
  "tsconfig.json": `{ "compilerOptions": { "strict": true }, "include": ["packages"] }`,
  [SETTINGS]: `export { default } from ${JSON.stringify(join(REPO, SETTINGS))};\n`,
  "packages/one/bin/four.ts": FOUR,
  // Made to go against it, and not counted: a fixture (slice-023h).
  "packages/one/fixtures/a-repo/apps/four.ts": FOUR,
  "packages/one/shared-test/four.ts": FOUR,
  "packages/one/src/deep/four.ts": FOUR,
  "packages/one/src/tangled.ts": TANGLED,
  "packages/one/src/typed.ts": `const words = { a: 1 };\nexport const first = words["a"];\n`,
  "packages/one/src/curly.ts":
    "export const run = (go: () => void, on: boolean) => {\n  if (on) go();\n};\n",
  "packages/one/tests/unit/four.test.ts": `${FOUR}prepare();\n`,
};

const made = () => {
  const root = realpathSync(tempFolder("dalbo-lint-dailies-"));
  for (const [path, text] of Object.entries(FILES)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  symlinkSync(join(REPO, "node_modules"), join(root, "node_modules"));
  return root;
};
const lintDailies = (root: ReturnType<typeof made>) =>
  spawnSync(process.execPath, [LINT_DAILIES, root], { encoding: "utf8" });

describe("pnpm lint-dailies", () => {
  it("counts each sort of rule in every folder, the smells not in tests", () => {
    // Act
    const { status, stdout, stderr } = lintDailies(made());

    // Assert
    expect({ status, stderr }).toStrictEqual({ status: 0, stderr: "" });
    const counts = countsSchema.parse(JSON.parse(stdout));
    const oxlint = join(REPO, "node_modules/oxlint/package.json");
    const { version } = packageSchema.parse(JSON.parse(readFileSync(oxlint, "utf8")));
    expect(counts.oxlintVersion).toBe(version);
    expect(counts.design).toMatchObject({
      "complexity/complexity": { "one/src": 1 },
      "typescript/dot-notation": { "one/src": 1 },
      "vitest/require-hook": { "one/tests": 1 },
    });
    expect(new Map(Object.entries(counts.design)).get("eslint/max-params")).toStrictEqual({
      "one/bin": 1,
      "one/shared-test": 1,
      "one/src/deep": 1,
    });
    expect(counts.layoutTotal).toBeGreaterThan(0);
  });

  it.each([
    ["its settings can't be read", "export default {", "couldn't run"],
    [
      "a rule is off that the list has",
      `import config from ${JSON.stringify(join(REPO, SETTINGS))};
export default { ...config, rules: { ...config.rules, "eslint/curly": "off" } };`,
      "the list has",
    ],
  ])("exits 2, and prints nothing to keep, where %s", (_what, settings, why) => {
    // Arrange
    const root = made();
    writeFileSync(join(root, SETTINGS), settings);

    // Act
    const { status, stdout, stderr } = lintDailies(root);

    // Assert
    expect({ status, stdout }).toStrictEqual({ status: 2, stdout: "" });
    expect(stderr).toContain(why);
  });
});
