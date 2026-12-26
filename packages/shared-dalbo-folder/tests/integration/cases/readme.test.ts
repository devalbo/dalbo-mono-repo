import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { folderPathSchema, placesIn } from "#src/node/places.ts";
import { openedToChange } from "#src/node/sqlite.ts";
import { acting } from "#tests/helpers/cases/acting.ts";
import { started } from "#tests/helpers/cases/realSuites.ts";

/** cl-rp1's case 29 of slice-031h1: the README's two lines for a terminal, as they're written there. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const README = readFileSync(join(import.meta.dirname, "..", "..", "..", "README.md"), "utf8");
const [WHO, LAST, ...MORE] = README.split("\n")
  .map((line) => line.trim())
  .filter((line) => line.startsWith("sqlite3 "));

const aHome = () => folderPathSchema.parse(tempFolder("shared-readme-"));
/** Both lines, each in a shell of its own, one after the other. */
const bothIn = async (home: ReturnType<typeof aHome>) => {
  const who = started(home, home, ["/bin/sh", "-c", String(WHO)]);
  const exits = [await who.ended];
  const last = started(home, home, ["/bin/sh", "-c", String(LAST)]);
  return { exits: [...exits, await last.ended], who: who.wrote(), last: last.wrote() };
};

describe("29: the README's two lines for a terminal", () => {
  it("are the two, and no other", () => {
    // Act, Assert
    expect([WHO, LAST]).toEqual([
      expect.stringContaining("who_has_what"),
      expect.stringContaining("changes"),
    ]);
    expect(MORE).toEqual([]);
  });

  it("answer with nobody having the record open", async () => {
    // Arrange
    const home = aHome();
    await acting(home, [{ does: "asks" }]).ended;
    const { record } = placesIn(home);
    // The last to close it takes its log away, as after a quiet night.
    const connection = openedToChange(record);
    connection.all(shownWords("select count(*) from changes"));
    connection.close();
    const opened = existsSync(`${record}-wal`);

    // Act
    const said = await bothIn(home);

    // Assert
    expect(opened).toBe(false);
    expect(said.exits, said.who + said.last).toEqual([0, 0]);
    expect(said.last).toMatch(/^\d+\|\d{4}-\d\d-\d\dT/u);
  });

  it("answer with a suite running, and say who has the workers", async () => {
    // Arrange
    const home = aHome();
    const its = acting(home, [{ does: "asks", asked: { package: "running" } }, { does: "stays" }]);
    await its.begun("stays");

    // Act
    const said = await bothIn(home);

    // Assert
    expect(said.exits, said.who + said.last).toEqual([0, 0]);
    expect(said.who).toContain("|running|");
  });
});
