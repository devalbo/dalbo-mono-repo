/** From bfg-mono-repo's packages/testing/game-testing/tests/closedNames.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import { tierOfName } from "#src/plugins/closedSets/closedNames.ts";
import type { NameTier } from "#src/plugins/closedSets/closedNames.ts";
import type { Name } from "#src/plugins/syntax.ts";

/** The one list of field names the closed-set rules read (closedNames.ts): each name's tier. */

describe("what a field's name says", () => {
  it.each<{ readonly name: Name; readonly tier: NameTier }>([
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
