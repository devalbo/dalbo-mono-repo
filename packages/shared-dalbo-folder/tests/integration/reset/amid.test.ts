import { dirname } from "node:path";
import { setTimeout as after } from "node:timers/promises";
import { counted } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { folderPathSchema, type Places } from "#src/node/places.ts";
import { type Ended, momentUnder, resetUnderHome } from "#tests/helpers/anotherProcess.ts";
import { HARMED, homeWithRecord, wellIn } from "#tests/helpers/reset/broken.ts";

/** Suites that start while resets go on (slice-031h6, "Two at once"). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });
const homeOf = ({ folder }: Places) => folderPathSchema.parse(dirname(dirname(folder)));

const heldSchema = z
  .object({
    its: z.array(counted("a worker's number", z.int())).readonly(),
    from: counted("milliseconds since 1970", z.int()),
    till: counted("milliseconds since 1970", z.int()),
  })
  .readonly();
type Held = z.infer<typeof heldSchema>;
/** Put right, or refused: anything else is a fault. */
const BY_ITSELF: ReadonlySet<Ended["exit"]> = new Set([0, 1]);
/** Whether two had one worker at one time. */
const shared = (one: Held, other: Held) =>
  one.from < other.till &&
  other.from < one.till &&
  one.its.some((each) => other.its.includes(each));

describe("suites that start while resets go on", () => {
  it.each([
    ["the record well", 24, () => {}],
    ["torn: none starts till it's put right", 0, HARMED["torn from its second page"]],
  ])(
    "each have workers that nobody else has at the time, and the record is whole after: %s",
    async (_name, atLeast, harm) => {
      // Arrange
      const places = homeWithRecord();
      harm(places);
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
      const suitesEnded = await Promise.all(suites);
      const resetsEnded = await Promise.all(resets);
      const held = suitesEnded
        .filter(({ exit }) => exit === 0)
        .map(({ said }) => heldSchema.parse(JSON.parse(said)));
      const last = await momentUnder(home);

      // Assert
      const twice = held.flatMap((one, at) =>
        held.slice(at + 1).filter((other) => shared(one, other)),
      );
      expect(twice).toStrictEqual([]);
      expect(held.filter(({ its }) => its.length > 0).length).toBeGreaterThanOrEqual(atLeast);
      expect(last.exit).toBe(0);
      expect(resetsEnded.filter(({ exit }) => !BY_ITSELF.has(exit))).toStrictEqual([]);
      expect(wellIn(places)).toMatchObject({ integrity_check: "ok" });
    },
  );
});
