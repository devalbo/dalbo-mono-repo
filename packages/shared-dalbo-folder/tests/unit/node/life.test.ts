import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { existsSync, readdirSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { endsWithSuite, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, onTestFinished } from "vitest";
import { lifeInFiles } from "#src/node/life.ts";
import { folderPathSchema, placesIn } from "#src/node/places.ts";
import { openedToLook } from "#src/node/sqlite.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";
import { suiteIdSchema } from "#src/sharedRecord.contract.ts";
import { shownWords } from "dalbo-brands";

/** Who's there, by files that are held (slice-031h2, Design 3), after cl-rp1's cases of life. The last starts real processes. */

const HELPER = join(import.meta.dirname, "..", "..", "helpers", "holdsItsFile.ts");
const LONG_AGO = new Date("2026-12-24T01:00:00.000Z");
const newId = () => suiteIdSchema.parse(randomUUID());
const CELL = new Int32Array(new SharedArrayBuffer(4));
const waits = (wait: Wait) => {
  Atomics.wait(CELL, 0, 0, wait);
};

const aFolder = (pause = waits) => {
  const home = folderPathSchema.parse(tempFolder("life-"));
  const places = placesIn(home);
  const id = newId();
  return {
    home,
    id,
    running: places.running,
    life: lifeInFiles(places, process.pid, pause),
    file: join(places.running, `${id}.${process.pid}`),
  };
};
/** Another process, holding the file of `id`. */
const another = async (home: ReturnType<typeof aFolder>["home"], id: ReturnType<typeof newId>) => {
  const child = endsWithSuite(
    spawn(process.execPath, ["--expose-gc", HELPER, home, id], {
      stdio: ["ignore", "pipe", "inherit"],
    }),
  );
  onTestFinished(() => void child.kill("SIGKILL"));
  await once(child.stdout, "data");
  return child;
};

describe("a file that's held", () => {
  it("is one that's there, with its process and its own time", () => {
    // Arrange
    const { life, id, file } = aFolder();
    life.hold(id);

    // Act
    utimesSync(file, LONG_AGO, LONG_AGO);

    // Assert
    expect(life.living()).toEqual([{ id, pid: process.pid, keptAt: "2026-12-24T01:00:00.000Z" }]);
  });

  it("has its time set to now by its keepalive, and is held still", () => {
    // Arrange
    const { life, id, file } = aFolder();
    life.hold(id);
    utimesSync(file, LONG_AGO, LONG_AGO);

    // Act
    life.keep(id);

    // Assert
    expect(life.living()[0]?.keptAt.slice(0, 10)).toBe(new Date().toISOString().slice(0, 10));
  });
});

describe("a file somebody else has the lock of", () => {
  it("is waited for where somebody's look has its lock for the moment", () => {
    // Arrange
    const looks = new Map<"look", ReturnType<typeof openedToLook>>();
    const { life, id, file } = aFolder(() => {
      looks.get("look")?.close();
      looks.clear();
    });
    writeFileSync(file, "");
    const look = openedToLook(folderPathSchema.parse(file));
    look.exec(shownWords("begin"));
    look.all(shownWords("select count(*) from sqlite_master"));
    looks.set("look", look);

    // Act
    life.hold(id);

    // Assert
    expect(looks.size).toBe(0);
    expect(life.living()).toHaveLength(1);
  });

  it("can't be had where another never lets go of it", () => {
    // Arrange
    const { life, id, home } = aFolder(() => {});
    life.hold(id);

    // Act
    const again = () => {
      lifeInFiles(placesIn(home), process.pid, () => {}).hold(id);
    };

    // Assert
    expect(again).toThrow("can't be held");
  });
});

describe("a file nobody holds", () => {
  it("isn't one that's there, and is taken away where its process isn't", () => {
    // Arrange
    const { life, running, file } = aFolder();
    const dead = join(running, `${newId()}.999999`);
    writeFileSync(dead, "");
    writeFileSync(file, "");

    // Act
    life.clearDead();

    // Assert
    expect(life.living()).toEqual([]);
    expect(existsSync(dead)).toBe(false);
    expect(existsSync(file)).toBe(true);
  });

  it("is nobody's where it's something else, or is cleared as it's looked at", () => {
    // Arrange
    const { life, running, file } = aFolder();
    writeFileSync(file, "something else, long enough to be read as a page's beginning".repeat(20));
    symlinkSync(join(running, "cleared"), join(running, `${newId()}.${process.pid}`));

    // Act
    const there = life.living();

    // Assert
    expect(there).toEqual([]);
  });

  it("with a name that isn't one of these is left alone", () => {
    // Arrange
    const { life, running } = aFolder();
    writeFileSync(join(running, "notes.txt"), "");

    // Act
    life.clearDead();

    // Assert
    expect(life.living()).toEqual([]);
    expect(readdirSync(running)).toEqual(["notes.txt"]);
  });
});

describe("a file that isn't as it was", () => {
  it("is no matter to a keepalive, where the folder was emptied", () => {
    // Arrange
    const { life, id, file } = aFolder();
    life.hold(id);
    rmSync(file);

    // Act
    const keeping = () => {
      life.keep(id);
    };

    // Assert
    expect(keeping).not.toThrow();
  });
});

describe("what can't be right in the folder", () => {
  it("is thrown by a hold, where the file isn't an empty one", () => {
    // Arrange
    const { life, id, file } = aFolder();
    writeFileSync(file, "something else, long enough to be read as a page's beginning".repeat(20));

    // Act
    const holding = () => {
      life.hold(id);
    };

    // Assert
    expect(holding).toThrow("file is not a database");
  });

  it("is thrown by a keepalive, where the folder is a file now", () => {
    // Arrange
    const { life, id, running } = aFolder();
    rmSync(running, { recursive: true });
    writeFileSync(running, "");

    // Act
    const keeping = () => {
      life.keep(id);
    };

    // Assert
    expect(keeping).toThrow("ENOTDIR");
  });

  it("is thrown where one that's ended goes on holding its file", () => {
    // Arrange
    const { life, id } = aFolder(() => {});
    life.hold(id);
    const [its] = life.living();

    // Act
    const ending = () => {
      if (its !== undefined) life.end({ ...its, pid: 999_999 });
    };

    // Assert
    expect(ending).toThrow("process 999999 was killed, and is still there");
  });
});

describe("another process", () => {
  it.each<NodeJS.Signals>(["SIGKILL", "SIGSTOP"])(
    "is there while it holds its file, one sent %s too, till it's gone",
    async (signal) => {
      // Arrange
      const { life, home, id } = aFolder();
      const child = await another(home, id);
      const [before] = life.living();

      // Act
      child.kill(signal);
      if (before !== undefined) life.end(before);

      // Assert
      expect(before).toMatchObject({ id, pid: child.pid });
      expect(life.living()).toEqual([]);
    },
    60_000,
  );
});
