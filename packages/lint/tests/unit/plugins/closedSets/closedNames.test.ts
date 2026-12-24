/** From bfg-mono-repo's packages/testing/game-testing/tests/closedNames.test.ts at 7ce6e0de0. */
import { tierOfName } from "@brute-force-games/game-testing";
import type { NameTier } from "@brute-force-games/game-testing";
import { expect, describe, it } from "vitest";

/** The one list of field names the walk and the lint read (closedNames.ts): each name's tier. */

describe("what a field's name says", () => {
  it.each<{ name: string; tier: NameTier }>([
    { name: "kind", tier: "closed" },
    { name: "code", tier: "closed" },
    { name: "profileId", tier: "closed" },
    { name: "roomId", tier: "closed" },
    { name: "reason", tier: "prose" },
    { name: "why", tier: "prose" },
    { name: "label", tier: "prose" },
    { name: "n", tier: "numeric" },
    { name: "version", tier: "numeric" },
    { name: "prototype", tier: "open" },
    { name: "Id", tier: "open" },
    { name: "note", tier: "open" },
  ])("$name is $tier", ({ name, tier }) => {
    // Act, Assert
    expect(tierOfName(name)).toBe(tier);
  });
});
