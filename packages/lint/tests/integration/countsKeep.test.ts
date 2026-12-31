import { existsSync } from "node:fs";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { RUNS, type Scene, sceneIn } from "#tests/helpers/repos/countsScene.ts";

/** What `pnpm counts:keep` leaves behind it (slice-023h; cl-vk7/595#5). What it keeps is counts-trend.feature's. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const SAID = "own folder, true: ";
/** The folder the stand-in said it was given; empty where it said none. */
const folderSaid = ({ lines }: Scene) =>
  lines()
    .find((line) => line.includes(SAID))
    ?.split(SAID)
    .at(1) ?? "";

describe("pnpm counts:keep", () => {
  it("leaves no folder of tests-kept's own once it has ended", async () => {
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
    await scene.run(`pnpm counts:keep ${RUNS}`);

    // Assert
    const folder = folderSaid(scene);
    expect(folder, scene.lines().join("\n")).toContain("dalbo-counts-");
    expect(existsSync(folder)).toBe(false);
  });
});
