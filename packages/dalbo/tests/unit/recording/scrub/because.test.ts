import { describe, expect, it } from "vitest";
import { pendingIn } from "#tests/unit/recording/pendingRows.ts";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/** Why a command was run, scrubbed before it's cut (slice-012a, Design 1). */

const RELAY = "<withheld: a relay address>";

describe("why it was run, scrubbed and cut (cl-rv1's implementation review, 1)", () => {
  it("cuts --because at 4,000 after its scrub, so a secret's longer words never take it past", async () => {
    // Arrange
    const fake = workspace({});
    const because = `${"a".repeat(3985)} ${wsAt(joined("x:y", "@z"))}`;

    // Act, Assert
    const told = await cli(fake, "slices", "--because", because);
    expect(told.code).toBe(0);

    // Assert
    const kept = pendingIn(fake)[0]?.fact.invokedBecause;
    expect(kept).toBe(`${"a".repeat(3985)} ${RELAY}`.slice(0, 4000));
    expect(kept).not.toContain("x:y");
  });
});
