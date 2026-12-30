import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { becauseFreeTextSchema } from "#src/kinds/brands.ts";
import { labelSchema } from "#src/repoLists/listWords.ts";
import { agentSchema } from "#src/sliceSchema.ts";
import { type Labelling, type Said, standingOf, writerRefusal } from "#src/labelRules.ts";

/**
 * A reader's one response (slice-012c, R11): where it stands when a store holds two, from rows
 * written before R11 (C1, cl-albo1 msg 527), and what a second is refused with (the nit there).
 */

const [VK7, RV1] = [agentSchema.parse("cl-vk7"), agentSchema.parse("cl-rv1")];

type Word = z.input<typeof labelSchema>;
type Why = z.input<typeof becauseFreeTextSchema>;

/** A label asked for on a message, with no reason. */
const asking = (raw: Word): Labelling => ({
  label: labelSchema.parse(raw),
  aboutKind: "slikWritten",
  labelledBecause: null,
});

/** A label an agent has given already, with no reason, and with one. */
const said = (raw: Word, author: typeof VK7): Said => ({ ...asking(raw), author });
const saidWhy = (raw: Word, author: typeof VK7, why: Why): Said => ({
  ...said(raw, author),
  labelledBecause: becauseFreeTextSchema.parse(why),
});

describe("the first response stands (slice-012c, R11, C1)", () => {
  it("stands on an agent's first response, by the order written, when a store holds two", () => {
    // Arrange
    const rows = [saidWhy("declined", VK7, "not mine"), said("accepted", VK7)];

    // Act, Assert
    expect(standingOf(rows, VK7, labelSchema.parse("accepted"))).toStrictEqual(rows[0]);
  });

  it("still stands on the latest status, a label of latest-per-agent", () => {
    // Arrange
    const rows = [saidWhy("status", VK7, "reading"), saidWhy("status", VK7, "building")];

    // Act, Assert
    expect(standingOf(rows, VK7, labelSchema.parse("status"))?.labelledBecause).toBe("building");
  });
});

describe("a second response refused, naming the one given and the way on (slice-012c, R11)", () => {
  it("says the response given, its reason, and that a change of mind is a new message re it", () => {
    // Arrange
    const rows = [saidWhy("declined", VK7, "not mine")];

    // Act, Assert
    expect(
      writerRefusal(asking("accepted"), { agent: VK7, addressees: [VK7], said: rows }),
    ).toMatchObject({
      code: "ALREADY_SAID",
      message:
        "accepted: cl-vk7 has responded already, declined: not mine; a change of mind is a new message re it",
    });
  });

  it("says one given without a reason as it is", () => {
    // Arrange
    const rows = [said("questioned", RV1)];

    // Act, Assert
    expect(
      writerRefusal(asking("questioned"), { agent: RV1, addressees: [RV1], said: rows })?.message,
    ).toBe(
      "questioned: cl-rv1 has responded already, questioned; a change of mind is a new message re it",
    );
  });
});
