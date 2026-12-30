import { spawnSync } from "node:child_process";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { CHECK_RUN_VARIABLE, MACHINE_FOLDER } from "dalbo-shared-dalbo-folder";
import { describe, expect, it } from "vitest";
import { PROGRAM_LIMIT_MS } from "#src/inTests/programLimit.ts";
import { tempFolder } from "#src/inTests/tempFolders.ts";

/** A command as a process of its own, under a home made for the test (slice-031h2, Design 1). Outside any repo, so no git is asked: a stand-in finds nothing. */

const PROGRAMS = join(import.meta.dirname, "..", "..", "..", "bin");
const BIN = join(PROGRAMS, "checkRun.ts");
const VIEW = join(MACHINE_FOLDER, "shared.view.json");

describe("checkRun.ts", () => {
  it.each([
    ["ends by itself", "process.exit(3)", 3],
    ["is ended by a signal", "process.kill(process.pid, 'SIGKILL')", 137],
  ])(
    "gives the exit of a command inside a run that %s, and keeps no row",
    (_how, does, exit) => {
      // Arrange
      const home = tempFolder("check-run-");
      const env = { ...process.env, HOME: home, [CHECK_RUN_VARIABLE]: "a-run" };

      // Act
      const { status } = spawnSync(
        process.execPath,
        [BIN, "check", "--", process.execPath, "-e", does],
        { cwd: home, env, encoding: "utf8" },
      );

      // Assert
      expect(status).toBe(exit);
      expect(() => readFileSync(join(home, VIEW))).toThrow("ENOENT");
    },
    PROGRAM_LIMIT_MS,
  );
});

describe("quick.ts", () => {
  it(
    "says in a line that its base is no branch, and exits 2 with nothing run",
    () => {
      // Arrange
      const home = tempFolder("quick-no-branch-");
      const standIn = join(home, "git");
      writeFileSync(standIn, "#!/bin/sh\nexit 1\n");
      chmodSync(standIn, 0o755);
      const PATH = [home, process.env.PATH].join(delimiter);
      const env = { ...process.env, HOME: home, PATH, [CHECK_RUN_VARIABLE]: "a-run" };

      // Act
      const { status, stdout, stderr } = spawnSync(
        process.execPath,
        [join(PROGRAMS, "quick.ts"), "--base", "nowhere"],
        { cwd: home, env, encoding: "utf8" },
      );

      // Assert
      expect({ status, said: `${stdout}${stderr}` }).toStrictEqual({
        status: 2,
        said: "quick: nowhere is no branch here: --base takes a branch's name, as main\n",
      });
    },
    PROGRAM_LIMIT_MS,
  );
});
