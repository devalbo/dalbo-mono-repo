import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { settingsIn } from "#src/node/settings.ts";
import { aHome } from "#tests/helpers/recordOnDisk.ts";

/** What the computer's owner has set (slice-031h2, Design 8). */

const textSchema = defaultBranded("SettingsText", z.string()).schema();
const homeSetTo = (text: Inferred<typeof textSchema>) => {
  const places = aHome();
  mkdirSync(dirname(places.settings), { recursive: true });
  writeFileSync(places.settings, text);
  return places;
};
const read = (places: ReturnType<typeof aHome>) => {
  const said: ShownWords[] = [];
  return { settings: settingsIn(places, (line) => void said.push(line)), said };
};

describe("the computer's settings", () => {
  it("are 95 of a hundred with no file", () => {
    // Arrange
    const places = aHome();

    // Act
    const { settings } = read(places);

    // Assert
    expect(settings).toEqual({ pool: { coresPercent: 95 } });
  });

  it("are the file's, one this dalbo doesn't know said and passed over", () => {
    // Arrange
    const places = homeSetTo(
      textSchema.parse(
        '{"pool": {"coresPercent": 50, "maxCoresAllowed": 8, "keptFromHeaviest": 2, "heaviestFromSeconds": 90, "light": 2}, "log": 1}',
      ),
    );

    // Act
    const { settings, said } = read(places);

    // Assert
    expect(settings).toEqual({
      pool: { coresPercent: 50, maxCoresAllowed: 8, keptFromHeaviest: 2, heaviestFromSeconds: 90 },
    });
    expect(said).toEqual([
      `${places.settings}: passed over in settings.pool: Unrecognized key: "light"`,
      `${places.settings}: passed over in settings: Unrecognized key: "log"`,
    ]);
  });

  it.each(['{"pool": {"coresPercent": 0}}', "{"])("are refused by the whole path at %s", (text) => {
    // Arrange
    const places = homeSetTo(textSchema.parse(text));

    // Act
    const reading = () => read(places);

    // Assert
    expect(reading).toThrow(`${places.settings} can't be used: `);
  });
});
