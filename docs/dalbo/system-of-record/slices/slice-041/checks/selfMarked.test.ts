import { spawnSync } from "node:child_process";
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { z } from "zod";

/** QUAL-01's part in the lint (slice-041, Design 5): no test marks itself as failing, by the repo's own config. */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");
const saidSchema = z.object({
  diagnostics: z.array(
    z.object({
      message: defaultBranded("LintMessage", z.string()).schema(),
      filename: defaultBranded("LintedFile", z.string()).schema(),
    }),
  ),
});

const inTest = (body: string) =>
  `import { expect, it } from "vitest";\nit("a", (context) => {\n  ${body}\n  expect(1).toBe(2);\n});\n`;
const MARKED: Readonly<Record<string, string>> = {
  "the test's own": inTest("context.task.fails = true;"),
  "taken out first": inTest("const { task } = context;\n  task.fails = true;"),
  "by its name in quotes": inTest(`context.task["fails"] = true;`),
};
const NEAR: Readonly<Record<string, string>> = {
  "a note on the test": inTest(`context.task.meta = { ...context.task.meta };`),
  "a word of its own": inTest("const fails = true;\n  expect(fails).toBe(true);"),
};
const FOLDERS = [
  "packages/dalbo/tests/unit",
  "packages/dalbo/tests/integration",
  "packages/facts/shared-test",
];

/** The repo's config, its globs taken a folder deeper, as FENCE-1 has it. */
const CONFIG = `import config from ${JSON.stringify(join(ROOT, "oxlint.config.ts"))};
export default {
  ...config,
  overrides: config.overrides.map((override) => ({
    ...override,
    files: override.files.map((glob) => "*/" + glob),
  })),
};
`;

/** What the lint says of `fails`, by file. */
const said = ((): ReadonlySet<string> => {
  const root = realpathSync(tempFolder("dalbo-self-marked-"));
  writeFileSync(join(root, "a.config.ts"), CONFIG);
  for (const [name, text] of Object.entries({ ...MARKED, ...NEAR })) {
    for (const folder of FOLDERS) {
      const file = join(root, name.replaceAll(/\W/gu, "-"), folder, "a.test.ts");
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
  }
  const { stdout } = spawnSync(
    join(ROOT, "node_modules", ".bin", "oxlint"),
    ["-c", "a.config.ts", "--format", "json", "."],
    { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const { diagnostics } = saidSchema.parse(JSON.parse(stdout));
  return new Set(
    diagnostics.filter(({ message }) => /\bfails\b/u.test(message)).map(({ filename }) => filename),
  );
})();
const filesOf = (name: string) =>
  FOLDERS.map((folder) => `${name.replaceAll(/\W/gu, "-")}/${folder}/a.test.ts`);

describe("a test that marks itself as failing", () => {
  it.each(Object.keys(MARKED))("is refused by the lint, in every folder of tests: %s", (name) => {
    expect(filesOf(name).filter((file) => !said.has(file))).toEqual([]);
  });

  it.each(Object.keys(NEAR))("isn't seen in %s", (name) => {
    expect(filesOf(name).filter((file) => said.has(file))).toEqual([]);
  });
});
