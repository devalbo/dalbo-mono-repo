import { describe, expect, it, onTestFinished, vi } from "vitest";
import { type HeldLock, StoreLocked } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { killedWithOpen, sqliteHeld } from "#tests/helpers/locks/otherProcess.ts";
import { lockHolder } from "#tests/helpers/locks/lockHolder.ts";
import { timed } from "#tests/helpers/locks/timed.ts";
import { type Place, placeOf, type Taker, TAKERS } from "#tests/integration/pairs/lockTakers.ts";

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * T-TOLD (slice-033a's contract, its first bullets; cl-rv1's verification): whatever waits for a lock tells the same
 * story of it, over real files with another process holding. Had: one wait, one hold. Refused: one wait, no less than
 * the one given, then `refused`, once, naming that lock. One that takes no write lock and isn't busy tells nothing. No
 * time has an upper limit here.
 */

const WAIT = 200;
const ends = (): void => {};
const BROKE = new Error("the body broke");
const fails = (): never => {
  throw BROKE;
};

/** The place held by another process till the test ends. */
const heldOff = async (at: Place, how: Taker["heldBy"]): Promise<void> => {
  if (how === null) return;
  if (how === "folder") {
    const { release } = await lockHolder(at.folder);
    onTestFinished(release);
    return;
  }
  if (how === "killed") await killedWithOpen(at.file);
  const other = await sqliteHeld(at.file, how === "killed" ? "file" : how);
  onTestFinished(() => other.letGo());
};

const had = (lock: HeldLock) => ["waited", "held"].map((what) => ({ what, lock }));
const toldBy = ({ takes, lock }: Taker) => (takes ? had(lock) : []);
const partsOf = (told: ReturnType<typeof timed>["told"]) =>
  told.map(({ what, lock }) => ({ what, lock }));

const named = (takers: readonly Taker[]) =>
  takers.map((taker): [Taker["name"], Taker] => [taker.name, taker]);

describe(
  "T-TOLD: each that waits for a lock tells it (slice-033a)",
  { tags: ["joins:lock-takers+lock-timings"] },
  () => {
    it.each(named(TAKERS))("%s, had at once", async (_name, taker) => {
      // Arrange
      const { timing, told } = timed();

      // Act
      await taker.run(placeOf(taker), timing, ends, 10_000);

      // Assert
      expect(partsOf(told)).toStrictEqual(toldBy(taker));
      for (const { ms } of told) expect(ms).toBeGreaterThanOrEqual(0);
      expect(told.every(({ ms }) => Number.isInteger(ms))).toBe(true);
    });

    it.each(named(TAKERS.filter(({ heldBy }) => heldBy !== null)))(
      "%s, held off past its wait",
      async (_name, taker) => {
        // Arrange
        const at = placeOf(taker);
        await heldOff(at, taker.heldBy);
        const { timing, told } = timed();

        // Act, Assert
        await expect(taker.run(at, timing, ends, WAIT)).rejects.toBeInstanceOf(StoreLocked);
        expect(partsOf(told)).toStrictEqual([
          { what: "waited", lock: taker.lock },
          { what: "refused", lock: taker.lock },
        ]);
        expect(told[0]?.ms).toBeGreaterThanOrEqual(WAIT);
      },
    );
  },
);

describe(
  "T-TOLD: each whose body throws (slice-033a)",
  { tags: ["joins:lock-takers+lock-timings"] },
  () => {
    it.each(named(TAKERS.filter(({ body }) => body)))(
      "%s, its body throwing",
      async (_name, taker) => {
        // Arrange
        const { timing, told } = timed();

        // Act, Assert
        await expect(taker.run(placeOf(taker), timing, fails, 10_000)).rejects.toBe(BROKE);
        expect(partsOf(told)).toStrictEqual(had(taker.lock));
      },
    );
  },
);
