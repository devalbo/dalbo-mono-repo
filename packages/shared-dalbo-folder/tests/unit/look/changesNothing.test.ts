import { readdirSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { lookUnder } from "#src/look/lookAtChecks.ts";
import { oneOpen } from "#tests/helpers/looking.ts";
import { byHand, NOW } from "#tests/helpers/recordOnDisk.ts";

/** A look changes nothing (slice-046f1): no file is new but SQLite's own two. */

describe("a look", () => {
  it("leaves the record's rows, its last change and its folder as they were", () => {
    // Arrange
    const { home, places } = oneOpen();
    const asked = shownWords(
      "select (select max(number) || ' at ' || max(at) from changes) lastChange, r.*, s.*, w.* from check_runs r, suites s, workers w",
    );
    const before = {
      rows: byHand(places, shownWords("select 1"), asked),
      files: readdirSync(places.folder),
    };

    // Act
    lookUnder(home);

    // Assert
    expect(byHand(places, shownWords("select 1"), asked)).toStrictEqual(before.rows);
    expect(readdirSync(places.folder).filter((name) => !/-(?:shm|wal)$/u.test(name))).toStrictEqual(
      before.files.filter((name) => !/-(?:shm|wal)$/u.test(name)),
    );
    expect(before.rows).toHaveLength(2);
    expect(JSON.stringify(before.rows)).toContain(`3 at ${NOW}`);
  });
});
