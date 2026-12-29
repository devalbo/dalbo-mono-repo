import { once } from "node:events";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as after } from "node:timers/promises";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { folderPathSchema, type Places } from "#src/node/places.ts";
import { resettingUnder, resetUnderHome } from "#tests/helpers/anotherProcess.ts";
import { HARMED, homeWithRecord, NOT_WRITTEN_OVER, wellIn } from "#tests/helpers/reset/broken.ts";
import { bytesIn } from "#tests/helpers/reset/resetting.ts";

/** A reset killed at any moment of it (slice-031h6, "Two at once"). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });
const homeOf = ({ folder }: Places) => folderPathSchema.parse(dirname(dirname(folder)));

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
  const again = await resetUnderHome(homeOf(places));
  return {
    // Either nothing has happened to it, or there's a copy of what it was; and whatever has a copy's name is one, whole.
    isKept: isAsBefore || kept.length === 1,
    areWhole: kept.every((copy) => JSON.stringify(copy) === JSON.stringify(before)),
    again: again.exit,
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
        areWhole: true,
        again: 0,
        after: { integrity_check: "ok", changes: 1 },
      })),
    );
  });
});
