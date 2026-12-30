import { realClock } from "dalbo-facts";
import { NO_RELAY } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, openEvoluStore } from "dalbo-store-evolu";
import { describe, expect, it, vi } from "vitest";
import { AGENT_A, freshFolder, running } from "#tests/helpers/evoluFolder.ts";

/** A store that closes: it syncs first, so what it wrote is with the others, and then it ends. */

describe("a store that's closed", () => {
  it("asks to sync first, as it did when it opened, and then ends", async () => {
    // Arrange
    const later = vi.fn<typeof realClock.later>(realClock.later);
    const store = await openEvoluStore(DALBO_EVOLU, {
      folder: freshFolder(),
      author: AGENT_A,
      relay: NO_RELAY,
      clock: { ...realClock, later },
      running,
    });
    const waitsToOpen = later.mock.calls.length;

    // Act
    await store[Symbol.asyncDispose]();

    // Assert
    expect(waitsToOpen).toBe(1);
    expect(later).toHaveBeenCalledTimes(2);
  });
});
