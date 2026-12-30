import { agentSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { evoluFailedWhere, evoluFolderSchema, evoluUnreadable } from "dalbo-store-evolu";
import { EVOLU_SAYS } from "#src/faults/says.ts";

/** Where Evolu refused a write (slice-033d2, Design 1; slice-062e, Design 2). */

const ME = agentSchema.parse("cl-vk7");
const FULL = new Error("disk full");
const FOLDER = evoluFolderSchema.parse("/home/me/.local/share/dalbo/0123456789ab/dalbo-db-evolu");

describe("where Evolu refused a write", () => {
  it("is the writer's own database, or what Evolu said of it", () => {
    // Arrange
    const making = evoluUnreadable(FOLDER, { is: "making", author: ME }, FULL);

    // Act, Assert
    expect(evoluFailedWhere(FULL, ME)).toStrictEqual({ is: "database", of: ME, making: false });
    expect(evoluFailedWhere(new Error("it failed", { cause: making }), ME)).toStrictEqual({
      is: "database",
      of: ME,
      making: true,
    });
  });

  it("is of a store that keeps no pages", () => {
    // Act, Assert
    expect(EVOLU_SAYS.writesTo).toStrictEqual({ stores: [{ shown: "evolu" }], pages: false });
  });
});
