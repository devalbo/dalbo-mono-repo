import { describe, expect, it } from "vitest";
import { type LintBucketed, letBySchema } from "#src/codeSmells/bucket/bucket.contract.ts";
import { BUCKETED, withLetBy } from "#src/codeSmells/bucket/bucketed.ts";
import { codeSmellsListSchema } from "#src/codeSmells/codeSmells.contract.ts";
import { configPrintedSchema, errorsIn } from "#src/codeSmells/lintRatchet/measured.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";

/** What lets some of a rule's finds by, beside the rule's own options; and a smell for later named once (slice-023k). By cl-rv1, for three faults that got by. */

const [NEW_CAP = expect.fail("no rule has finds for later")] = BUCKETED;
const { letBy: LET_BY } = NEW_CAP;
/** Another name let by, in place of those. */
const OTHERS = letBySchema.parse({ capIsNewExceptions: ["Shout"] });

describe("withLetBy", () => {
  it("keeps the rule's own options, and what follows them", () => {
    // Arrange
    const own = [{ properties: false }, "more"];

    // Act
    const options = withLetBy(own, LET_BY);

    // Assert
    expect(options).toStrictEqual([{ properties: false, ...LET_BY }, "more"]);
  });

  it("adds its names to those the rule lets by already", () => {
    // Act
    const options = withLetBy([{ capIsNewExceptions: ["Own"] }], OTHERS);

    // Assert
    expect(options).toStrictEqual([{ capIsNewExceptions: ["Own", "Shout"] }]);
  });
});

/** Whether the check holds `new-cap`, by these options, where the dailies' has it at its own. */
const heldBy = (options: LintBucketed["letBy"]) =>
  errorsIn(
    configPrintedSchema.parse(JSON.stringify({ rules: { "new-cap": ["deny", options] } })),
    configPrintedSchema.parse('{ "rules": { "new-cap": "warn" } }'),
  );

describe("a rule some of whose finds are for later, as an error of the check's", () => {
  it("is held with what lets those by, and not with others let by", () => {
    // Act
    const [held, notHeld] = [heldBy(LET_BY), heldBy(OTHERS)];

    // Assert
    expect(held).toStrictEqual(["eslint/new-cap"]);
    expect(notHeld).toStrictEqual([]);
  });
});

describe("the smells for later", () => {
  it("are refused where one is named twice", () => {
    // Arrange
    const once = {
      smell: "let",
      laterFor: { is: "scenario-style" },
      why: "a",
      approvedBy: APPROVAL,
    };
    const lists = [[once], [once, once]].map((forLater) => ({
      approvedBy: [APPROVAL],
      forLater,
      rows: [],
    }));

    // Act
    const [one, two] = lists.map((list) => codeSmellsListSchema.safeParse(list));

    // Assert
    expect(one?.success).toBe(true);
    expect(String(two?.error)).toContain("a smell is for later once");
  });
});
