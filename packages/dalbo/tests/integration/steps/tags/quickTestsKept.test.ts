import { execFile } from "node:child_process";
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { expect, it, vi } from "vitest";

/** Which files `pnpm quick`'s tests-kept asks git for (slice-047f, slice-023h): its real program, over a stand-in git, none run. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const KEPT = join(import.meta.dirname, "..", "..", "..", "tags", "testsKept.ts");

/** A git where a file was taken out for each kind of place a test is in, each with one test, and one that's no test's: it says all of them. */
const GIT = `#!/usr/bin/env node
const { readFileSync } = require("node:fs");
const args = process.argv.slice(2).filter((word) => word !== "--no-replace-objects");
const GONE = {
  "packages/gone/tests/unit/a.test.ts": 'it("gone from tests", () => {});',
  "packages/gone/shared-test/a.ts": 'it("gone from shared-test", () => {});',
  "packages/gone/src/a.ts": 'it("gone from no test", () => {});',
  "docs/dalbo/features/gone.feature": "Feature: a\\n\\n  Scenario: gone from dalbo's features\\n    Given one\\n",
  "packages/gone/tests/features/a.feature": "Feature: b\\n\\n  Scenario: gone from a package's features\\n    Given one\\n",
};
const files = Object.keys(GONE);
const COMMIT = "${"b".repeat(40)}";
if (args[0] === "merge-base" || args[0] === "rev-parse") process.stdout.write(COMMIT + "\\n");
else if (args.includes("diff"))
  process.stdout.write(files.map((file) => ":100644 000000 b c D\\0" + file + "\\0").join("") + "\\0");
else if (args[0] === "cat-file")
  for (const asked of readFileSync(0, "utf8").split("\\0").filter(Boolean)) {
    const text = GONE[asked.slice(asked.indexOf(":") + 1)];
    process.stdout.write("${"c".repeat(40)} blob " + Buffer.byteLength(text) + "\\n" + text + "\\n");
  }
`;

it("are tests, what's shared, dalbo's features, and a package's own", async () => {
  // Arrange
  const git = join(tempFolder("dalbo-quick-kept-"), "git");
  mkdirSync(git);
  writeFileSync(join(git, "git"), GIT);
  chmodSync(join(git, "git"), 0o755);
  writeFileSync(join(git, "package.json"), '{ "type": "commonjs" }');
  const PATH = [git, process.env["PATH"] ?? ""].join(delimiter);

  // Act
  const { promise, resolve } = Promise.withResolvers<ReturnType<typeof join>>();
  execFile(
    process.execPath,
    [KEPT],
    { env: { ...process.env, PATH } },
    (_error, stdout, stderr) => {
      resolve(`${stdout}${stderr}`);
    },
  );
  const said = await promise;

  // Assert
  for (const place of ["tests", "shared-test", "dalbo's features", "a package's features"])
    expect(said).toContain(`gone from ${place}`);
  expect(said).not.toContain("gone from no test");
});
