import { jsonLogsAt, jsonRootSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";

/** Where the JSON store is, by its root alone (slice-062c, Design 4). */

describe("the JSON store's root", () => {
  it("is absolute, and its logs are in its store/", () => {
    // Act
    const logs = jsonLogsAt(jsonRootSchema.parse("/repo/docs/dalbo/system-of-record"));

    // Assert
    expect(logs).toBe("/repo/docs/dalbo/system-of-record/store");
  });

  it.each(["docs/dalbo/system-of-record", "/", ""])("is never %j", (root) => {
    // Act, Assert
    expect(jsonRootSchema.safeParse(root).success).toBe(false);
  });
});
