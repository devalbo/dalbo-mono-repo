import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TEMP_CLEANUP } from "../../../src/preset.ts";
import {
  removeTempFolders,
  type TempFolder,
  tempFolder,
  tempPrefixSchema,
} from "../../../src/inTests/tempFolders.ts";

describe("a test's temp folders (slice-022a, A13)", () => {
  it("makes a new, empty folder under the system's temp folder, named from its prefix", () => {
    const folder = tempFolder("temp-folders-");
    expect(folder.startsWith(join(tmpdir(), "temp-folders-"))).toBe(true);
    expect(existsSync(folder)).toBe(true);
    expect(tempFolder("temp-folders-")).not.toBe(folder);
  });

  it("removes every folder made, whole, and empties its list", () => {
    const folder = tempFolder("temp-folders-");
    writeFileSync(join(folder, "kept"), "a file");
    removeTempFolders();
    expect(existsSync(folder)).toBe(false);
    const removed: TempFolder[] = [];
    removeTempFolders((each) => {
      removed.push(each);
    });
    expect(removed).toEqual([]);
  });

  it("removes a folder a test locked to read only, and the folders inside it", () => {
    const folder = tempFolder("temp-folders-");
    mkdirSync(join(folder, "inner"));
    writeFileSync(join(folder, "inner", "kept"), "a file");
    chmodSync(join(folder, "inner"), 0o500);
    chmodSync(folder, 0o500);
    removeTempFolders();
    expect(existsSync(folder)).toBe(false);
  });

  it("says each folder it couldn't remove, after trying them all, and keeps them to try again", () => {
    const [first, second] = [tempFolder("temp-folders-"), tempFolder("temp-folders-")];
    const tried: TempFolder[] = [];
    expect(() => {
      removeTempFolders((folder) => {
        tried.push(folder);
        throw new Error(folder === first ? "EBUSY" : "EPERM");
      });
    }).toThrow(`temp folders not removed:\n${first}: Error: EBUSY\n${second}: Error: EPERM`);
    expect(tried).toEqual([first, second]);
    removeTempFolders();
    expect([existsSync(first), existsSync(second)]).toEqual([false, false]);
  });
});

describe("a temp folder's name, and its removal's place (slice-022a, A13)", () => {
  it("takes a prefix of lowercase letters, digits and dashes, ending in a dash", () => {
    expect(tempPrefixSchema.safeParse("dalbo-bin-").success).toBe(true);
    for (const bad of ["dalbo-bin", "Dalbo-", "-", "../up-", `a${"b".repeat(61)}-`]) {
      expect(tempPrefixSchema.safeParse(bad).success, bad).toBe(false);
    }
  });

  it("is removed at each file's end by the setup file every kind's run takes", () => {
    expect(TEMP_CLEANUP.endsWith(join("src", "inTests", "tempCleanup.ts"))).toBe(true);
    expect(existsSync(TEMP_CLEANUP)).toBe(true);
  });
});
