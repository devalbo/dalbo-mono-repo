import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as after } from "node:timers/promises";
import { shownWords, type ShownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { Places } from "#src/node/places.ts";
import type { ResetEnded } from "#src/reset/reset.contract.ts";
import { turnAt } from "#src/reset/turn.ts";
import { HARMED, homeWithRecord } from "#tests/helpers/reset/broken.ts";
import { leftIn, reset } from "#tests/helpers/reset/resetting.ts";

/** One reset at a time (slice-031h6, "Two at once"). */

const LONG = 5000;
const { "a table that's gone": noTable } = HARMED;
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

/** What was so, what's done before the first has its turn, and what's done while the second waits. */
type Meanwhile = readonly [
  so: ShownWords,
  before: (places: Places) => Promise<ResetEnded> | void,
  meanwhile: (places: Places) => void,
];

const nothing = () => {};

describe("a second reset puts the record right itself", () => {
  it.each<Meanwhile>([
    [shownWords("the first did nothing"), nothing, nothing],
    [shownWords("the only copy was there before"), (places) => reset(places), nothing],
    [
      shownWords("the first left a copy, and the record is broken still"),
      noTable,
      ({ putAside }) => {
        mkdirSync(join(putAside, "2026-12-24T14-59-59Z"), { recursive: true });
      },
    ],
  ])("where %s", async (_name, before, meanwhile) => {
    // Arrange
    const places = homeWithRecord();
    await before(places);
    const done = await turnHad(places);

    // Act
    const second = reset(places, { turnAfter: LONG });
    await after(120);
    meanwhile(places);
    done();

    // Assert
    await expect(second).resolves.toHaveProperty("is", "put-right");
  });
});
