import { agentSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  askedOnSchema,
  askLackingSchema,
  askNamedSchema,
  askOpenSchema,
} from "#src/pages/views/asks/questions.contract.ts";
import { asksPrinted } from "#src/pages/views/asks/asksPrinted.ts";

/** slice-046b: `view questions` in words. */

const TODAY = askedOnSchema.parse("2026-12-24");
const ask = {
  named: "cl-rp1/30",
  askedOf: agentSchema.parse("devalbo"),
  askedBy: "cl-rp1",
  kind: "decide",
  question: "do you take the three?",
  askedOn: "2026-12-23",
  holdsUp: "slice-038a's closing",
};
const open = z.array(askOpenSchema);

describe("view questions, in words", () => {
  it("is a table, what can't be read whole, and those put by", () => {
    // Arrange
    const standing = {
      open: open.parse([
        { ...ask, named: "cl-rp1/9", askedOn: "2026-12-12", holdsUp: `${"x".repeat(34)}👍 more` },
        ask,
        { ...ask, named: "cl-albo1/98", kind: "do", askedOn: "2026-12-24" },
        { ...ask, named: "cl-rp1/41", askedOn: "2026-12-25", holdsUp: "y".repeat(36) },
      ]),
      lacking: z.array(askLackingSchema).parse([
        { named: "cl-vk7/14", askedOf: "devalbo", question: "may it?", lacks: ["Blocks"] },
        { named: "cl-vk7/2", askedOf: "devalbo", question: "and it?", lacks: ["Kind", "Asked"] },
      ]),
      later: [askNamedSchema.parse("cl-vk7/15"), askNamedSchema.parse("cl-vk7/16")],
    };

    // Act
    const said = asksPrinted(standing, TODAY);

    // Assert
    expect(said).toBe(`ASK          KIND    WAITING  HOLDS UP                              QUESTION
cl-rp1/9     decide  12 days  ${"x".repeat(34)}…   do you take the three?
cl-rp1/30    decide  1 day    slice-038a's closing                  do you take the three?
cl-albo1/98  do      today    slice-038a's closing                  do you take the three?
cl-rp1/41    decide  today    ${"y".repeat(36)}  do you take the three?

Can't be read whole:
cl-vk7/14  no Blocks line       may it?
cl-vk7/2   no Kind, Asked line  and it?

2 to be asked later: cl-vk7/15, cl-vk7/16`);
  });

  it.each([
    [[], "nothing outstanding"],
    [["cl-vk7/14"], "nothing outstanding\n\n1 to be asked later: cl-vk7/14"],
  ])("says so with nothing open, %j put by", (later, words) => {
    // Arrange
    const standing = { open: [], lacking: [], later: z.array(askNamedSchema).parse(later) };

    // Act
    const said = asksPrinted(standing, TODAY);

    // Assert
    expect(said).toBe(words);
  });
});
