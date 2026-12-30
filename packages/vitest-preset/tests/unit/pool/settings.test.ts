import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "#src/inTests/tempFolders.ts";
import { checkWorkersIn } from "#src/pool/settings.ts";

/** The workspace's settings (slice-031h, Design 5). */

const folderWith = (
  path: Parameters<typeof join>[0],
  text: Parameters<typeof writeFileSync>[1],
) => {
  const folder = tempFolder("settings-");
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
  return folder;
};

const RULES = { workspace: "a-repo", longFromSeconds: 120, leastForLong: 4 };

describe("the workspace's settings", () => {
  it("are the file's at the repo's root, a limit left out or not", () => {
    // Act, Assert
    for (const given of [RULES, { ...RULES, maxWorkersAllowed: 8 }]) {
      expect(checkWorkersIn(folderWith("check-workers.json", JSON.stringify(given)))).toStrictEqual(
        given,
      );
    }
  });

  it("are refused by their whole path where the file's wrong, or gone", () => {
    // Arrange
    const repo = folderWith("check-workers.json", "{}");

    // Act, Assert
    expect(() => checkWorkersIn(repo)).toThrow(`${join(repo, "check-workers.json")} can't be used`);

    // Arrange
    const none = tempFolder("settings-");

    // Act, Assert
    expect(() => checkWorkersIn(none)).toThrow(`${join(none, "check-workers.json")} can't be used`);
  });
});
