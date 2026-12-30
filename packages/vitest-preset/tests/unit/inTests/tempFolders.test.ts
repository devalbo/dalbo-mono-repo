import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TEMP_CLEANUP } from "#src/preset.ts";
import {
  removeTempFolders,
  type TempFolder,
  tempFolder,
  tempPrefixSchema,
  removeWhole,
} from "#src/inTests/tempFolders.ts";

describe("a test's temp folders (slice-022a, A13)", () => {
  it("makes a new, empty folder under the system's temp folder, named from its prefix", () => {
    // Act
    const folder = tempFolder("temp-folders-");

    // Assert
    expect(folder.startsWith(join(tmpdir(), "temp-folders-"))).toBe(true);
    expect(existsSync(folder)).toBe(true);

    // Act, Assert
    expect(tempFolder("temp-folders-")).not.toBe(folder);
  });

  it("removes every folder made, whole, and empties its list", () => {
    // Arrange
    const folder = tempFolder("temp-folders-");
    writeFileSync(join(folder, "kept"), "a file");

    // Act
    removeTempFolders(removeWhole);

    // Assert
    expect(existsSync(folder)).toBe(false);

    // Arrange
    const removed: TempFolder[] = [];

    // Act
    removeTempFolders((each) => {
      removed.push(each);
    });

    // Assert
    expect(removed).toStrictEqual([]);
  });
});

describe("a test's temp folders that are hard to remove", () => {
  it("removes a folder a test locked to read only, and the folders inside it", () => {
    // Arrange
    const folder = tempFolder("temp-folders-");
    mkdirSync(join(folder, "inner"));
    writeFileSync(join(folder, "inner", "kept"), "a file");
    chmodSync(join(folder, "inner"), 0o500);
    chmodSync(folder, 0o500);

    // Act
    removeTempFolders(removeWhole);

    // Assert
    expect(existsSync(folder)).toBe(false);
  });

  it("says each folder it couldn't remove, after trying them all, and keeps them to try again", () => {
    // Arrange
    const [first, second] = [tempFolder("temp-folders-"), tempFolder("temp-folders-")];
    const tried: TempFolder[] = [];
    const whyNot = new Map([
      [first, "EBUSY"],
      [second, "EPERM"],
    ]);

    // Act, Assert
    expect(() => {
      removeTempFolders((folder) => {
        tried.push(folder);
        throw new Error(whyNot.get(folder));
      });
    }).toThrow(`temp folders not removed:\n${first}: Error: EBUSY\n${second}: Error: EPERM`);
    expect(tried).toStrictEqual([first, second]);

    // Act
    removeTempFolders(removeWhole);

    // Assert
    expect([existsSync(first), existsSync(second)]).toStrictEqual([false, false]);
  });
});

describe("a temp folder's name, and its removal's place (slice-022a, A13)", () => {
  it("takes a prefix of lowercase letters, digits and dashes, ending in a dash", () => {
    // Act, Assert
    expect(tempPrefixSchema.safeParse("dalbo-bin-").success).toBe(true);
    for (const bad of ["dalbo-bin", "Dalbo-", "-", "../up-", `a${"b".repeat(61)}-`]) {
      expect(tempPrefixSchema.safeParse(bad).success, bad).toBe(false);
    }
  });

  it("is removed at each file's end by the setup file every kind's run takes", () => {
    // Assert
    expect(TEMP_CLEANUP.endsWith(join("src", "inTests", "tempCleanup.ts"))).toBe(true);
    expect(existsSync(TEMP_CLEANUP)).toBe(true);
  });
});
