import { describe, expect, it } from "vitest";
import { pendingText } from "../../helpers/locks/pending/pendingText.ts";
import { z } from "zod";
import { cli } from "../../helpers/cli.ts";
import { workspace } from "../../helpers/sliceCommands.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/** Why a command was run, scrubbed before it's cut (slice-012a, Design 1). */

const RELAY = "<withheld: a relay address>";

const PENDING = "/home/me/.local/share/dalbo/pending/0123456789ab.jsonl";

describe("why it was run, scrubbed and cut (cl-rv1's implementation review, 1)", () => {
  it("cuts --because at 4,000 after its scrub, so a secret's longer words never take it past", async () => {
    const fake = workspace();
    const because = `${"a".repeat(3985)} ${wsAt(joined("x:y", "@z"))}`;
    expect((await cli(fake, "slices", "--because", because)).code).toBe(0);
    const [row] = pendingText(fake, PENDING).split("\n");
    const kept = z
      .object({ fact: z.object({ invokedBecause: z.string() }) })
      .parse(JSON.parse(row ?? "{}")).fact.invokedBecause;
    expect(kept).toBe(`${"a".repeat(3985)} ${RELAY}`.slice(0, 4000));
    expect(kept).not.toContain("x:y");
  });
});
