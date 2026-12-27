import { existsSync } from "node:fs";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { expect, it, vi } from "vitest";
import { RUNS, sceneIn } from "#tests/helpers/repos/countsScene.ts";

/** What `pnpm counts:keep` leaves behind it (slice-023h; cl-vk7/595#5). What it keeps is counts-trend.feature's. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

it("leaves no folder of tests-kept's own once it has ended", () => {
  // Arrange: a stand-in for tests-kept, which says the folder it was given and that it was there.
  const scene = sceneIn(tempFolder("dalbo-counts-"));
  scene.write("package.json", '{ "name": "small", "type": "module" }');
  scene.write(
    "packages/vitest-preset/bin/testsKept.ts",
    `import { existsSync } from "node:fs";
const folder = process.argv[2];
process.stderr.write("own folder, " + existsSync(folder) + ": " + folder);
process.exitCode = 2;
`,
  );

  // Act
  scene.run(`pnpm counts:keep ${RUNS}`);

  // Assert
  const said = scene.lines().find((line) => line.includes("own folder, true: "));
  const [, folder = ""] = said?.split("own folder, true: ") ?? [];
  expect(folder, scene.lines().join("\n")).toContain("dalbo-counts-");
  expect(existsSync(folder)).toBe(false);
});
