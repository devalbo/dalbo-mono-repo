import { agentSchema, becauseFreeTextSchema, labelSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  checkLabelled,
  type Labelling,
  labelledWhy,
  labelRefusal,
  type Said,
  standingOf,
  writerRefusal,
} from "#src/labelRules.ts";

const [VK7, RV1, ALBO1] = ["cl-vk7", "cl-rv1", "cl-albo1"].map((raw) => agentSchema.parse(raw));
if (VK7 === undefined || RV1 === undefined || ALBO1 === undefined) throw new Error("three agents");

type Word = z.input<typeof labelSchema>;
type Why = z.input<typeof becauseFreeTextSchema>;

/** A label on a message, with no reason, and with one. */
const onSlik = (raw: Word): Labelling => ({
  label: labelSchema.parse(raw),
  aboutKind: "slikWritten",
  labelledBecause: null,
});
const onSlikWhy = (raw: Word, why: Why): Labelling => ({
  ...onSlik(raw),
  labelledBecause: becauseFreeTextSchema.parse(why),
});

/** A label an agent has given already, with no reason, and with one. */
const said = (raw: Word, author: typeof VK7): Said => ({ ...onSlik(raw), author });
const saidWhy = (raw: Word, author: typeof VK7, why: Why): Said => ({
  ...onSlikWhy(raw, why),
  author,
});

describe("a label's on and because, over the fact (slice-012c, Design 7, B)", () => {
  it("takes each response as its rules say, and any other label anywhere", () => {
    // Arrange
    const onASlice: Labelling = { ...onSlik("nit"), aboutKind: "sliceAdded" };

    // Act, Assert
    for (const taken of [
      onSlik("accepted"),
      onSlikWhy("declined", "not mine"),
      onSlik("questioned"),
      onSlikWhy("questioned", "which store?"),
      onASlice,
    ]) {
      expect(labelRefusal(taken), taken.label).toBeNull();
    }
  });

  it("refuses one on a row it isn't put on, one missing a because it needs, and one given one it takes none of", () => {
    // Act, Assert
    expect(labelRefusal({ ...onSlik("accepted"), aboutKind: "sliceAdded" })).toMatchObject({
      code: "LABEL_NOT_HERE",
      message: "accepted: it's put on slikWritten, not a sliceAdded",
    });
    expect(labelRefusal(onSlik("declined"))).toMatchObject({
      code: "REASON_NEEDED",
      message: "declined: it needs a reason: say why",
    });
    expect(labelRefusal(onSlikWhy("accepted", "yes"))).toMatchObject({
      code: "REASON_NOT_TAKEN",
      message: "accepted: it takes no reason: give it without one",
    });
  });
});

describe("a label's on and because, as checkFacts asks (slice-012c, Design 7, B)", () => {
  it("throws for checkFacts on a rowLabelled refused, and passes any other fact", () => {
    // Act, Assert
    expect(() => {
      checkLabelled({ type: "rowLabelled", ...onSlik("declined") });
    }).toThrow("declined: it needs a reason");
    expect(() => {
      checkLabelled({ type: "sliceAdded", ...onSlik("declined") });
    }).not.toThrow();
    expect(() => {
      checkLabelled({ type: "rowLabelled", ...onSlik("accepted") });
    }).not.toThrow();
  });
});

describe("a label's by, and what's said already, before a writer writes (Design 7, B)", () => {
  it("refuses a response from an agent the message isn't to, and takes one from an addressee", () => {
    // Act, Assert
    expect(
      writerRefusal(onSlik("accepted"), { agent: ALBO1, addressees: [VK7, RV1], said: [] }),
    ).toMatchObject({
      code: "LABEL_NOT_YOURS",
      message: "accepted: only an agent the message is to gives it, and cl-albo1 isn't one",
    });
    expect(
      writerRefusal(onSlik("accepted"), { agent: VK7, addressees: [VK7, RV1], said: [] }),
    ).toBeNull();
    expect(writerRefusal(onSlik("nit"), { agent: ALBO1, addressees: [], said: [] })).toBeNull();
  });

  it("refuses any second response by an agent, the same or another (R11); takes another agent's", () => {
    // Arrange
    const rows = [said("questioned", VK7)];

    // Act, Assert
    expect(
      writerRefusal(onSlik("questioned"), { agent: VK7, addressees: [VK7, RV1], said: rows }),
    ).toMatchObject({
      code: "ALREADY_SAID",
      message:
        "questioned: cl-vk7 has responded already, questioned; a change of mind is a new message re it",
    });
    expect(
      writerRefusal(onSlik("accepted"), { agent: VK7, addressees: [VK7, RV1], said: rows })?.code,
    ).toBe("ALREADY_SAID");
    expect(
      writerRefusal(onSlikWhy("declined", "too big"), { agent: VK7, addressees: [VK7], said: rows })
        ?.code,
    ).toBe("ALREADY_SAID");
    expect(
      writerRefusal(onSlik("accepted"), { agent: RV1, addressees: [VK7, RV1], said: rows }),
    ).toBeNull();
    expect(
      writerRefusal(onSlik("accepted"), {
        agent: VK7,
        addressees: [VK7],
        said: [saidWhy("status", VK7, "on it")],
      }),
    ).toBeNull();
  });
});

describe("a label's by, given again by its agent (Design 7, B)", () => {
  it("refuses a status the same as the agent's latest, and takes a change of it", () => {
    // Arrange
    const rows = [saidWhy("status", VK7, "reading"), saidWhy("status", VK7, "building")];

    // Act, Assert
    expect(
      writerRefusal(onSlikWhy("status", "building"), { agent: VK7, addressees: [], said: rows })
        ?.code,
    ).toBe("ALREADY_SAID");
    expect(
      writerRefusal(onSlikWhy("status", "reading"), { agent: VK7, addressees: [], said: rows }),
    ).toBeNull();
  });

  it("refuses a label of each kind the agent gave already, the same words, and takes it with others", () => {
    // Arrange
    const rows = [saidWhy("nit", VK7, "a typo"), saidWhy("nit", RV1, "a typo")];

    // Act, Assert
    expect(
      writerRefusal(onSlikWhy("nit", "a typo"), { agent: VK7, addressees: [], said: rows }),
    ).toMatchObject({
      code: "ALREADY_SAID",
      message: "nit: cl-vk7 has said it already",
    });
    expect(
      writerRefusal(onSlikWhy("nit", "another"), { agent: VK7, addressees: [], said: rows }),
    ).toBeNull();
    expect(
      writerRefusal(onSlikWhy("nit", "a typo"), { agent: ALBO1, addressees: [], said: rows }),
    ).toBeNull();
  });
});

describe("where an agent stands, a standing for each group (cl-albo1 msg 480)", () => {
  it("stands on each agent's first response (R11, C1), its own alone, a status kept apart", () => {
    // Arrange
    const accepted = labelSchema.parse("accepted");
    const status = labelSchema.parse("status");
    const rows = [
      said("questioned", VK7),
      said("accepted", RV1),
      said("accepted", VK7),
      saidWhy("status", VK7, "on part 6"),
    ];
    const declined = labelSchema.parse("declined");

    // Act, Assert
    expect([
      standingOf(rows, VK7, accepted)?.label,
      standingOf(rows, VK7, declined)?.label,
      standingOf(rows, RV1, accepted)?.label,
    ]).toStrictEqual(["questioned", "questioned", "accepted"]);
    expect(standingOf(rows, VK7, status)?.labelledBecause).toBe("on part 6");
    expect([standingOf(rows, RV1, status), standingOf(rows, ALBO1, accepted)]).toStrictEqual([
      null,
      null,
    ]);
  });

  it("refuses a status said already as the agent's standing, the same words, never a response's", () => {
    // Arrange
    const rows = [saidWhy("status", VK7, "on part 6"), said("accepted", VK7)];

    // Act, Assert
    expect(
      writerRefusal(onSlikWhy("status", "on part 6"), { agent: VK7, addressees: [], said: rows })
        ?.code,
    ).toBe("ALREADY_SAID");
    expect(
      writerRefusal(onSlikWhy("status", "on part 7"), { agent: VK7, addressees: [], said: rows }),
    ).toBeNull();
    expect(
      writerRefusal(onSlik("accepted"), { agent: VK7, addressees: [VK7], said: rows })?.code,
    ).toBe("ALREADY_SAID");
  });
});

describe("a labelling told of, not thrown, as an import asks (slice-031b)", () => {
  it("is why it's refused, and nothing for one taken or any other fact", () => {
    // Arrange
    const refused = onSlik("declined");

    // Act, Assert
    expect(labelledWhy({ type: "rowLabelled", ...refused })).toBe(
      "declined: it needs a reason: say why",
    );
    expect(labelledWhy({ type: "rowLabelled", ...onSlik("accepted") })).toBeNull();
    expect(labelledWhy({ type: "sliceAdded", ...refused })).toBeNull();
  });

  it("stands for nobody who hasn't said one of its group", () => {
    // Act, Assert
    expect(standingOf([said("accepted", RV1)], VK7, labelSchema.parse("accepted"))).toBeNull();
    expect(standingOf([], VK7, labelSchema.parse("nit"))).toBeNull();
  });
});
