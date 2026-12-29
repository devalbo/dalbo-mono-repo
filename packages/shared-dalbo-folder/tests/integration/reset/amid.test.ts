import { once } from "node:events";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as after } from "node:timers/promises";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { folderPathSchema, type Places } from "#src/node/places.ts";
import { momentUnder, resettingUnder, resetUnderHome } from "#tests/helpers/anotherProcess.ts";
import { HARMED, homeWithRecord, NOT_WRITTEN_OVER, wellIn } from "#tests/helpers/reset/broken.ts";
import { bytesIn } from "#tests/helpers/reset/resetting.ts";

/** Resets with others amid them, and one killed at any moment (slice-031h6, "Two at once"). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });
const homeOf = ({ folder }: Places) => folderPathSchema.parse(dirname(dirname(folder)));

const heldSchema = z
  .object({ its: z.array(z.int()).readonly(), from: z.number(), till: z.number() })
  .readonly();
type Held = z.infer<typeof heldSchema>;
/** Whether two had one worker at one time. */
const shared = (one: Held, other: Held) =>
  one.from < other.till &&
  other.from < one.till &&
  one.its.some((each) => other.its.includes(each));

describe("suites that start while resets go on", () => {
  it("each have workers that nobody else has at the time, and the record is whole after", async () => {
    // Arrange
    const places = homeWithRecord();
    const home = homeOf(places);

    // Act
    const resets = Array.from({ length: 12 }, async (_, at) => {
      await after(at * 90);
      return resetUnderHome(home);
    });
    const suites = Array.from({ length: 24 }, async (_, at) => {
      await after(at * 50);
      return momentUnder(home);
    });
    const held = (await Promise.all(suites)).map(({ said }) => heldSchema.parse(JSON.parse(said)));
    const exits = (await Promise.all(resets)).map(({ exit }) => exit);

    // Assert
    const twice = held.flatMap((one, at) =>
      held.slice(at + 1).filter((other) => shared(one, other)),
    );
    expect(twice).toStrictEqual([]);
    expect(held.every(({ its }) => its.length > 0)).toBe(true);
    expect(exits.every((exit) => exit === 0 || exit === 1)).toBe(true);
    expect(wellIn(places)).toMatchObject({ integrity_check: "ok" });
  });
});

const MOMENTS = Array.from({ length: 20 }, (_, at) => 60 + at * 6);
const killedAt = async (ms: (typeof MOMENTS)[number], harm: (places: Places) => void) => {
  const places = homeWithRecord();
  harm(places);
  const before = bytesIn(places.folder);
  const child = resettingUnder(homeOf(places));
  const closed = once(child, "close");
  await after(ms);
  child.kill("SIGKILL");
  await closed;
  const now = bytesIn(places.folder);
  const isAsBefore = JSON.stringify(now) === JSON.stringify(before);
  const whole = readdirSync(places.folder).includes("put-aside")
    ? readdirSync(places.putAside).filter((name) => !name.endsWith("-partial"))
    : [];
  const kept = whole.map((name) => bytesIn(folderPathSchema.parse(join(places.putAside, name))));
  return {
    // Either nothing has happened to it, or there's a whole copy of what it was.
    isKept: isAsBefore || kept.some((copy) => JSON.stringify(copy) === JSON.stringify(before)),
    again: (await resetUnderHome(homeOf(places))).exit,
    after: wellIn(places),
  };
};

describe("a reset that's killed", () => {
  it.each([
    ["written over", HARMED["torn from its seventh page"]],
    ["cut first", NOT_WRITTEN_OVER["not SQLite's"]],
  ])("at any moment loses nothing, and run again it's put right: %s", async (_name, harm) => {
    // Act
    const seen = await Promise.all(MOMENTS.map((ms) => killedAt(ms, harm)));

    // Assert
    expect(seen).toStrictEqual(
      MOMENTS.map(() => ({
        isKept: true,
        again: 0,
        after: { integrity_check: "ok", changes: 1 },
      })),
    );
  });
});
