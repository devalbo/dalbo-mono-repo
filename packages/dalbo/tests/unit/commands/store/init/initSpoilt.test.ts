import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { NOTHING, UNREADABLE } from "#tests/helpers/storeConfigs.ts";
import { FOLDER, fakeWith } from "#tests/unit/commands/store/init/foldersSeen.ts";

describe("dalbo init on a spoilt SQLite file with a log beside it (slice-033d2)", () => {
  it("moves the log with it, and says why, so the new store is never written over by it", async () => {
    // Arrange
    const file = `${FOLDER}/dalbo-db.sqlite`;
    const fake = fakeWith({ ...NOTHING, sqlite: "there", list: UNREADABLE }, { clock: [0] });
    fake.files.set(filePathSchema.parse(`${file}-wal`), fileTextSchema.parse("a log"));

    // Act
    const ran = await cli(fake, "init", "--store", "sqlite");

    // Assert
    const aside = `${file}-aside-19700101T000000Z`;
    expect(ran.printed.join("\n")).toContain(
      `move it aside, with what SQLite keeps beside it and would write over the new one: mv "${file}" "${aside}", then mv "${file}-wal" "${aside}-wal", then run this again`,
    );
  });
});
