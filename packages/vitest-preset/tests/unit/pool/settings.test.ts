import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "../../../src/inTests/tempFolders.ts";
import {
  checkWorkersIn,
  machineSettingsIn,
  poolSizeOf,
  poolsOf,
} from "../../../src/pool/settings.ts";

/** The pool's two settings files (slice-031h, Design 5). */

const folderWith = (
  path: Parameters<typeof join>[0],
  text: Parameters<typeof writeFileSync>[1],
) => {
  const folder = tempFolder("settings-");
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
  return folder;
};

describe("the machine's settings", () => {
  it("are 95 of a hundred with no file, and else the file's", () => {
    expect(machineSettingsIn(tempFolder("settings-"))).toEqual({ pool: { coresPercent: 95 } });
    const given = { pool: { coresPercent: 50, maxCoresAllowed: 8 } };
    const home = folderWith(".dalbo/settings.json", JSON.stringify(given));
    expect(machineSettingsIn(home)).toEqual(given);
  });

  it("are refused by the file's whole path where they're wrong", () => {
    for (const wrong of ['{"pool": {"coresPercent": 0}}', "{"]) {
      const home = folderWith(".dalbo/settings.json", wrong);
      expect(() => machineSettingsIn(home)).toThrow(
        `${join(home, ".dalbo/settings.json")} can't be used: `,
      );
    }
  });

  it.each([
    { cores: 14, pool: { coresPercent: 95 }, size: 13 },
    { cores: 14, pool: { coresPercent: 95, maxCoresAllowed: 8 }, size: 8 },
    { cores: 14, pool: { coresPercent: 50, maxCoresAllowed: 8 }, size: 7 },
    { cores: 2, pool: { coresPercent: 10 }, size: 1 },
  ])("make a pool of $size, from $pool and $cores cores", ({ cores, pool, size }) => {
    expect(poolSizeOf({ pool }, cores)).toBe(size);
  });
});

const RULES = { workspace: "a-repo", longFromSeconds: 120, leastForLong: 4 };

describe("the workspace's settings", () => {
  it("are the file's at the repo's root, a limit left out or not", () => {
    for (const given of [RULES, { ...RULES, maxWorkersAllowed: 8 }]) {
      expect(checkWorkersIn(folderWith("check-workers.json", JSON.stringify(given)))).toEqual(
        given,
      );
    }
  });

  it("are refused by their whole path where the file's wrong, or gone", () => {
    const repo = folderWith("check-workers.json", "{}");
    expect(() => checkWorkersIn(repo)).toThrow(`${join(repo, "check-workers.json")} can't be used`);
    const none = tempFolder("settings-");
    expect(() => checkWorkersIn(none)).toThrow(`${join(none, "check-workers.json")} can't be used`);
  });

  it("add a folder of slots of the workspace's own, where it has a limit", () => {
    const rules = checkWorkersIn(folderWith("check-workers.json", JSON.stringify(RULES)));
    const machine = { folder: join("/home", ".dalbo/machine/workers-1"), size: 13 };
    expect(poolsOf("/home", 13, rules)).toEqual([machine]);
    expect(poolsOf("/home", 13, { ...rules, maxWorkersAllowed: 8 })).toEqual([
      { folder: join(machine.folder, "workspaces/a-repo"), size: 8 },
      machine,
    ]);
  });
});
