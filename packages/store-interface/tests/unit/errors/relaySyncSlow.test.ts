import { lockWaitMsSchema } from "dalbo-facts";
import { joined, wsAt } from "dalbo-facts/shared-test";
import { RelaySyncSlowError, syncsAtSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

describe("a relay silent past the wait (slice-022a, A17)", () => {
  it("names the store, the relay and the wait", () => {
    // Arrange
    const at = syncsAtSchema.parse(wsAt("localhost:4398/"));

    // Act
    const slow = new RelaySyncSlowError({
      store: "evolu",
      at,
      waitMs: lockWaitMsSchema.parse(5000),
    });

    // Assert
    expect(slow.message).toBe(
      joined("the relay at w", "s://localhost:4398/ didn't answer within 5000 ms"),
    );
    expect(slow).toMatchObject({ name: "RelaySyncSlowError", store: "evolu", at, waitMs: 5000 });
  });
});
