import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import { folderPathSchema } from "#src/node/places.ts";
import { resetUnder } from "#src/reset/command.ts";
import { newId } from "#tests/helpers/lifeFolder.ts";
import { homeWithRecord } from "#tests/helpers/reset/broken.ts";
import { runningHere } from "#tests/helpers/reset/resetting.ts";

/** What the command answers with (slice-031h6, Design 8). */

const homeOf = ({ folder }: ReturnType<typeof homeWithRecord>) =>
  folderPathSchema.parse(dirname(dirname(folder)));

describe("the command", () => {
  it("exits 0 where the record was put right, its copy named by the time", async () => {
    // Arrange
    const places = homeWithRecord();

    // Act
    const { exit, lines } = await resetUnder(homeOf(places), 1000);

    // Assert
    expect(exit).toBe(0);
    expect(lines[1]).toMatch(/put-aside\/\d{4}-\d\d-\d\dT\d\d-\d\d-\d\dZ$/u);
  });

  it("exits 1 where it refused", async () => {
    // Arrange
    const places = homeWithRecord();
    runningHere(places, newId());

    // Act
    const { exit } = await resetUnder(homeOf(places), 1000);

    // Assert
    expect(exit).toBe(1);
  });
});
