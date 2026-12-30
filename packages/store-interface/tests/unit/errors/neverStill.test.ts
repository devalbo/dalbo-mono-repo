import { agentSchema, lockWaitMsSchema } from "dalbo-facts";
import { StoreNeverStillError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

const CASES = [
  { of: agentSchema.parse("cl-vk7"), whose: "cl-vk7's" },
  { of: null, whose: "everybody's" },
];

describe("a database that never held still to be copied (slice-062b, Design 8)", () => {
  it.each(CASES)("names whose it was, and for how long: $whose", ({ of, whose }) => {
    // Act
    const never = new StoreNeverStillError({
      store: "evolu",
      of,
      waitMs: lockWaitMsSchema.parse(50),
    });

    // Assert
    expect(never).toMatchObject({ name: "StoreNeverStillError", store: "evolu", of, waitMs: 50 });
    expect(never.message).toBe(
      `${whose} database in the evolu store was being written each time it was copied, for 50 ms`,
    );
  });
});
