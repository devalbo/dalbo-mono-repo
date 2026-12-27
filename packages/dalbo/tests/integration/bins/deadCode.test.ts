import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { dalboAt } from "#tests/helpers/realDalbo.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * `pnpm dead-code` (slice-023c) on a small repo with one of each thing knip finds, read by this repo's own knip.jsonc: so
 * a run that reads nothing, or settings that stop finding a kind, fail here.
 */

const HERE = realpathSync(import.meta.dirname);
const REPO = HERE.slice(0, HERE.indexOf("/packages/"));
const DEAD_CODE = filePathSchema.parse(join(REPO, "packages/vitest-preset/bin/deadCode.ts"));

const packageSchema = z.object({ version: defaultBranded("InstalledKnip", z.string()).schema() });

/** Each file's text, by its path. */
type FilesMade = Readonly<
  Record<z.input<typeof filePathSchema>, Parameters<typeof writeFileSync>[1]>
>;
const FILES: FilesMade = {
  "package.json": `{ "name": "small", "private": true, "type": "module" }`,
  "pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "packages/one/package.json": `{ "name": "one", "type": "module", "exports": "./src/index.ts", "dependencies": { "nobody-imports": "1.0.0" } }`,
  // An entry file: what it passes on and nobody takes is listed as any other name is.
  "packages/one/src/index.ts": `export { passedOn } from "./passed.ts";\n`,
  "packages/one/src/passed.ts": "export const passedOn = 1;\n",
  "packages/one/bin/run.ts": `import { used } from "../src/words.ts";\nimport "not-listed";\nused();\n`,
  "packages/one/src/words.ts": `export const used = () => 1;
export const onlyTested = () => 2;
export const unused = () => 3;
export type Unused = "unused";
export const inItsOwnFile = () => 4;
inItsOwnFile();
`,
  "packages/one/src/alone.ts": "export const alone = 1;\n",
  "packages/one/tests/unit/words.test.ts": `import { onlyTested } from "../../src/words.ts";\nonlyTested();\n`,
};

const made = () => {
  const root = filePathSchema.parse(realpathSync(tempFolder("dalbo-dead-code-")));
  for (const [path, text] of Object.entries(FILES)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  copyFileSync(join(REPO, "knip.jsonc"), join(root, "knip.jsonc"));
  symlinkSync(join(REPO, "node_modules"), join(root, "node_modules"));
  return root;
};
const deadCode = (root: ReturnType<typeof made>) => dalboAt(DEAD_CODE, root, [root]);

describe("pnpm dead-code", () => {
  // `inItsOwnFile` isn't there: it's in use, and only needn't be exported.
  it("finds one of each, and says which only a test uses", async () => {
    // Act
    const { code, stdout, stderr } = await deadCode(made());

    // Assert
    expect(stderr).toBe("");
    expect(code).toBe(0);
    const knip = join(REPO, "node_modules/knip/package.json");
    const { version } = packageSchema.parse(JSON.parse(readFileSync(knip, "utf8")));
    const at = "packages/one";
    const everything = { foundBy: "everything" };
    expect(JSON.parse(stdout)).toEqual({
      knipVersion: version,
      found: [
        { kind: "unlisted", file: `${at}/bin/run.ts`, name: "not-listed", ...everything },
        { kind: "dependency", file: `${at}/package.json`, name: "nobody-imports", ...everything },
        { kind: "file", file: `${at}/src/alone.ts`, name: null, ...everything },
        { kind: "export", file: `${at}/src/index.ts`, name: "passedOn", ...everything },
        { kind: "export", file: `${at}/src/passed.ts`, name: "passedOn", ...everything },
        {
          kind: "export",
          file: `${at}/src/words.ts`,
          name: "onlyTested",
          foundBy: "production",
        },
        { kind: "export", file: `${at}/src/words.ts`, name: "unused", ...everything },
        { kind: "type", file: `${at}/src/words.ts`, name: "Unused", ...everything },
      ],
    });
  });

  it("exits 2, and prints nothing to keep, where knip can't run", async () => {
    // Arrange
    const root = made();
    writeFileSync(join(root, "knip.jsonc"), "{ not settings");

    // Act
    const { code, stdout, stderr } = await deadCode(root);

    // Assert
    expect(code).toBe(2);
    expect(stdout).toBe("");
    expect(stderr).toContain("dead-code: knip couldn't run, or be read");
  });
});
