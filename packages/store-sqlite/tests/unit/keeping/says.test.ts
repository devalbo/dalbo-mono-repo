import { agentSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { SQLITE_SAYS } from "#src/sqliteWrites.ts";

/** What SQLite says of itself (slice-062e). */

describe("SQLite's write that failed", () => {
  it("was in its one database, nobody's, and it keeps no pages and takes any row", () => {
    // Act
    const { where } = SQLITE_SAYS.writeFailed(new Error("disk full"), agentSchema.parse("cl-a"));

    // Assert
    expect(where).toStrictEqual({ is: "database", of: null, making: false });
    expect(SQLITE_SAYS.neverTakes()).toBeNull();
    expect(SQLITE_SAYS.writesTo).toStrictEqual({ stores: [{ shown: "sqlite" }], pages: false });
  });
});
