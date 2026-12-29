import { setTimeout as after } from "node:timers/promises";
import { describe, expect, it } from "vitest";
import { placesIn } from "#src/node/places.ts";
import { turnAt } from "#src/reset/turn.ts";
import { HARMED, homeWithRecord } from "#tests/helpers/reset/broken.ts";
import { leftIn, reset } from "#tests/helpers/reset/resetting.ts";

/** One reset at a time (slice-031h6, "Two at once"). */

const LONG = 5000;
const { "a table that's gone": noTable } = HARMED;
type Places = ReturnType<typeof placesIn>;
const turnHad = async (places: Places) => {
  const turn = await turnAt(places, 0);
  return turn?.done ?? (() => {});
};

describe("two resets at once", () => {
  it("are one: the second waits, says the first did it, and does nothing", async () => {
    // Arrange
    const places = homeWithRecord();
    noTable(places);

    // Act
    const ended = await Promise.all([
      reset(places, { turnAfter: LONG }),
      reset(places, { turnAfter: LONG }),
    ]);

    // Assert
    expect(ended).toMatchObject([{ is: "put-right" }, { is: "another-did" }]);
    expect(leftIn(places)).toHaveLength(1);
  });

  it("where the first did nothing, the second puts it right", async () => {
    // Arrange
    const places = homeWithRecord();
    const done = await turnHad(places);

    // Act
    const second = reset(places, { turnAfter: LONG });
    await after(120);
    done();

    // Assert
    await expect(second).resolves.toHaveProperty("is", "put-right");
  });

  it("gives up on one that never ends", async () => {
    // Arrange
    const places = homeWithRecord();
    const done = await turnHad(places);

    // Act
    const ended = await reset(places, { turnAfter: 100 });
    done();

    // Assert
    expect(ended).toStrictEqual({ is: "record-busy", aside: null });
  });
});
