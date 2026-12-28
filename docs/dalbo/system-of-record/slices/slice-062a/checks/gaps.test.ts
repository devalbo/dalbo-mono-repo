import { mkdirSync, readdirSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import {
  agentSchema,
  factIdSchema,
  factTypeNameSchema,
  filePathSchema,
  StoreLocked,
  TEN_SECONDS,
} from "dalbo-facts";
import { NODE_TIMING, steppedClock, toldBy, waitOf } from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { knownMigrations } from "#src/keeping/known.ts";
import { listOfCopy } from "#src/keeping/listIn.ts";
import { sqliteRowsAsWritten } from "#src/keeping/rowsAsWritten.ts";
import { stamp } from "#src/keeping/stamped.ts";
import { retried } from "#src/keeping/tried.ts";
import { openedSqlite } from "#src/sqliteFile.ts";
import { migrationsFolderSchema } from "#src/sqliteStore.ts";
import { fileOfFour } from "#tests/helpers/listed.ts";
import { unmadeFile } from "#tests/helpers/madeFile.ts";

/** What slice-062a's planted faults got past (cl-vk7's review). */

type Once = Parameters<typeof retried>[1];
const busy = () => {
  throw Object.assign(new Error("database is locked"), { errcode: 5 });
};

describe("a look's wait, told", () => {
  it("is told where a try was busy and the next only found the files moved", async () => {
    // Arrange
    const { timing, told } = toldBy(steppedClock());
    const once = vi
      .fn<Once>(() => [])
      .mockImplementationOnce(busy)
      .mockReturnValueOnce(null);

    // Act
    await retried(unmadeFile(), once, { lockWait: waitOf(100), timing });

    // Assert
    expect(told).toStrictEqual([{ what: "waited", lock: "sqlite", ms: 4 }]);
  });

  it("is told with the refusal where the first try is the last", async () => {
    // Arrange
    const { timing, told } = toldBy(steppedClock());

    // Act
    const ending = retried(unmadeFile(), busy, { lockWait: waitOf(0), timing });

    // Assert
    await expect(ending).rejects.toThrow(StoreLocked);
    expect(told.map(({ what }) => what)).toStrictEqual(["waited", "refused"]);
  });
});

describe("what's left after a look", () => {
  it("is no copy, read or not", () => {
    // Arrange
    const { file } = fileOfFour();
    const temp = tempFolder("dalbo-temp-");
    vi.stubEnv("TMPDIR", temp);

    // Act
    const none = listOfCopy(file);
    writeFileSync(`${file}-wal`, "");
    const list = listOfCopy(file);
    vi.unstubAllEnvs();

    // Assert
    expect(none).toBeNull();
    expect(list).toHaveLength(4);
    expect(readdirSync(temp)).toStrictEqual([]);
  });
});

describe("a file's stamp", () => {
  it("is another once it's written again, its size as it was", () => {
    // Arrange
    const file = filePathSchema.parse(join(tempFolder("dalbo-stamp-"), "a"));
    writeFileSync(file, "one");
    const before = stamp(file);

    // Act
    utimesSync(file, 1, 1);

    // Assert
    expect(stamp(file)).not.toBe(before);
  });
});

describe("a yes or no that's empty", () => {
  it("is read as empty, and never as no", () => {
    // Arrange
    const file = unmadeFile();
    const type = factTypeNameSchema.parse("oddKind");
    const id = factIdSchema.parse("8QmTq0aXb1cD2eF3gH4iJw");
    using db = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
    db.exec(
      `CREATE TABLE odd_kind (id TEXT, author TEXT, sure INTEGER); INSERT INTO odd_kind VALUES ('${id}', 'cl-vk7', NULL)`,
    );
    const sure = defaultBranded("Sure", z.boolean()).schema().nullable();

    // Act
    const rows = sqliteRowsAsWritten(file, new Map([[type, z.strictObject({ sure })]]), {
      lockWait: TEN_SECONDS,
      timing: NODE_TIMING,
    });

    // Assert
    expect(rows).toStrictEqual([
      { type, id, author: agentSchema.parse("cl-vk7"), fields: { sure: null } },
    ]);
  });
});

describe("this dalbo's migrations", () => {
  it("are the folders alone, whatever file is beside them", () => {
    // Arrange
    const folder = tempFolder("dalbo-migrations-");
    mkdirSync(join(folder, "20261206171733_facts"));
    writeFileSync(join(folder, "20261206171733_facts", "migration.sql"), "");
    writeFileSync(join(folder, "README.md"), "");

    // Act
    const known = knownMigrations(migrationsFolderSchema.parse(folder));

    // Assert
    expect(known.map(({ name }) => name)).toStrictEqual(["20261206171733_facts"]);
  });
});
