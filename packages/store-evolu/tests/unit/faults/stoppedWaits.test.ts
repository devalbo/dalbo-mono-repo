import { setTimeout } from "node:timers/promises";
import { type AlarmClock, realClock } from "dalbo-facts";
import { steppedClock } from "dalbo-facts/shared-test";
import { openEvoluStore, DALBO_EVOLU } from "dalbo-store-evolu";
import { describe, expect, it } from "vitest";
import { workerStopped } from "#src/faults/workerFaults.ts";
import { databaseOf } from "#src/node/files.ts";
import { AGENT_A, freshFolder, running } from "#tests/helpers/evoluFolder.ts";
import { hangingRelay } from "#tests/helpers/listening.ts";
import { READ_ONLY } from "./seen.ts";

/** What waits for a relay as its database's worker stops (slice-033d2, Design 5): cl-vk7/747#3, where the relay hasn't answered yet. */

/** A clock whose first wait passes, as the open's, and no other's ever does. */
const passingOnce = (): AlarmClock => {
  const laters = [realClock.later];
  const still = steppedClock(0);
  return { ...realClock, later: (run, ms) => (laters.shift() ?? still.later)(run, ms) };
};

describe("a store whose worker has stopped, its relay never reached", () => {
  it("closes without waiting for it", async () => {
    // Arrange
    const relay = await hangingRelay();
    const options = {
      folder: freshFolder(),
      author: AGENT_A,
      relay: relay.relay,
      clock: passingOnce(),
      running,
      syncWaitMs: 200,
    };
    const store = await openEvoluStore(DALBO_EVOLU, options);
    workerStopped(databaseOf(options.folder, AGENT_A))(READ_ONLY);
    await setTimeout(1);

    // Act
    const closing = store[Symbol.asyncDispose]();

    // Assert
    await expect(closing).resolves.toBeUndefined();
    relay.close();
  });
});
