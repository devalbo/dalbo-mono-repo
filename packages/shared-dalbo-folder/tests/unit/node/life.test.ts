import { existsSync, readdirSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lifeInFiles } from "#src/node/life.ts";
import { folderPathSchema, placesIn } from "#src/node/places.ts";
import { openedToChange, openedToLook } from "#src/node/sqlite.ts";
import { shownWords } from "dalbo-brands";
import { holdingUnder } from "#tests/helpers/anotherProcess.ts";
import { aFolder, newId, waits } from "#tests/helpers/lifeFolder.ts";

/** Who's there, by files that are held (slice-031h2, Design 3), after cl-rp1's cases of life. The last starts real processes. */

const LONG_AGO = new Date("2026-12-24T01:00:00.000Z");

describe("a file that's held", () => {
  it("is one that's there, with its process and its own time", () => {
    // Arrange
    const { life, id, file } = aFolder(waits);
    life.hold(id);

    // Act
    utimesSync(file, LONG_AGO, LONG_AGO);

    // Assert
    expect(life.living()).toStrictEqual([
      { id, pid: process.pid, keptAt: "2026-12-24T01:00:00.000Z" },
    ]);
  });

  it("has its time set to now by its keepalive, and is held still", () => {
    // Arrange
    const { life, id, file } = aFolder(waits);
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
    const look = openedToLook(file);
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
    const { life, running, file } = aFolder(waits);
    const dead = join(running, `${newId()}.999999`);
    writeFileSync(dead, "");
    writeFileSync(file, "");

    // Act
    life.clearDead();

    // Assert
    expect(life.living()).toStrictEqual([]);
    expect(existsSync(dead)).toBe(false);
    expect(existsSync(file)).toBe(true);
  });

  it("is nobody's where it's something else, or is cleared as it's looked at", () => {
    // Arrange
    const { life, running, file } = aFolder(waits);
    writeFileSync(file, "something else, long enough to be read as a page's beginning".repeat(20));
    symlinkSync(join(running, "cleared"), join(running, `${newId()}.${process.pid}`));

    // Act
    const there = life.living();

    // Assert
    expect(there).toStrictEqual([]);
  });

  it("with a name that isn't one of these is left alone", () => {
    // Arrange
    const { life, running } = aFolder(waits);
    writeFileSync(join(running, "notes.txt"), "");

    // Act
    life.clearDead();

    // Assert
    expect(life.living()).toStrictEqual([]);
    expect(readdirSync(running)).toStrictEqual(["notes.txt"]);
  });
});

describe("a journal", () => {
  it("is taken away with its file", () => {
    // Arrange
    const { life, running } = aFolder(waits);
    const dead = join(running, `${newId()}.999999`);
    writeFileSync(dead, "");
    writeFileSync(`${dead}-journal`, "");

    // Act
    life.clearDead();

    // Assert
    expect(readdirSync(running)).toStrictEqual([]);
  });

  it("is taken away where its file is gone already", () => {
    // Arrange
    const { life, running } = aFolder(waits);
    writeFileSync(join(running, `${newId()}.999999-journal`), "");

    // Act
    life.clearDead();

    // Assert
    expect(readdirSync(running)).toStrictEqual([]);
  });
});

describe("a journal that isn't a dead one's", () => {
  it("is left where its process is there, though its file is gone", () => {
    // Arrange
    const { life, running } = aFolder(waits);
    const its = `${newId()}.${process.pid}-journal`;
    writeFileSync(join(running, its), "");

    // Act
    life.clearDead();

    // Assert
    expect(readdirSync(running)).toStrictEqual([its]);
  });

  it("is left where its file is held, whoever's process the name has", () => {
    // Arrange
    const { life, running } = aFolder(waits);
    const file = join(running, `${newId()}.999999`);
    const connection = openedToChange(folderPathSchema.parse(file));
    connection.exec(shownWords("begin exclusive"));
    writeFileSync(`${file}-journal`, "");

    // Act
    life.clearDead();

    // Assert
    const left = existsSync(`${file}-journal`);
    connection.close();
    expect(left).toBe(true);
  });

  it("with a name that isn't one of these is left alone", () => {
    // Arrange
    const { life, running } = aFolder(waits);
    const others = [`${newId()}.999999-wal`, "notes-journal"];
    for (const name of others) writeFileSync(join(running, name), "");

    // Act
    life.clearDead();

    // Assert
    expect(readdirSync(running)).toStrictEqual(others);
  });
});

describe("a file that isn't as it was", () => {
  it("is no matter to a keepalive, where the folder was emptied", () => {
    // Arrange
    const { life, id, file } = aFolder(waits);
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
    const { life, id, file } = aFolder(waits);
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
    const { life, id, running } = aFolder(waits);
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
    const there = life.living();

    // Act
    const ending = () => {
      for (const its of there) life.end({ ...its, pid: 999_999 });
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
      const { life, home, id } = aFolder(waits);
      const { child } = await holdingUnder(home, id);
      const before = life.living();

      // Act
      child.kill(signal);
      for (const its of before) life.end(its);

      // Assert
      expect(before).toMatchObject([{ id, pid: child.pid }]);
      expect(life.living()).toStrictEqual([]);
    },
    60_000,
  );
});
