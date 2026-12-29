import { describe, expect, it } from "vitest";
import { change, opened } from "#tests/helpers/recordOnDisk.ts";
import { freeListTorn, homeWithRecord, wellIn } from "#tests/helpers/reset/broken.ts";
import { reset } from "#tests/helpers/reset/resetting.ts";
import { runOf } from "#shared-test/rows.ts";

/** The new record used for long, after the old one's pages went wrong (slice-031h6, "What it rests on"). */

describe("a record that was torn where SQLite's own check doesn't look", () => {
  it("is put right all the same, and is well once it's been used for long", async () => {
    // Arrange
    const places = homeWithRecord();
    freeListTorn(places);
    const runs = Array.from({ length: 300 }, () => runOf({ pid: process.pid }));

    // Act
    const ended = await reset(places);
    for (const run of runs) change(places, { run, ended: [] });

    // Assert
    expect(ended).toMatchObject({ is: "put-right", was: { is: "nothing-found" } });
    expect(wellIn(places)).toStrictEqual({ integrity_check: "ok", changes: 301 });
    expect(opened(places).record.running()).toHaveLength(300);
  });
});
