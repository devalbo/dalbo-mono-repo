import { type FileText, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { asksStandingOf, askWhole } from "#src/pages/views/asks/asksRead.ts";
import { askNamedSchema } from "#src/pages/views/asks/questions.contract.ts";
import { ASKER, askOf, BODY, DEVALBO, fileOf } from "./asksText.ts";

/** slice-046b, Design 3 to 6: what an open ask says, what it lacks, and which are shown. */

const text = fileTextSchema.parse.bind(fileTextSchema);

const WHOLE = askOf(
  text("land it? - open"),
  text(`
- **Kind:** Decide, an approval.
- **Asked:** 2026-12-23 (UTC), after 2026-12-22.
- **Waits on it:** slice-002's start,
  and slice-003's.
- **How:** answer.
`),
);

describe("an open ask", () => {
  it("is read whole, a line that goes on read to its end", () => {
    // Arrange
    const file = WHOLE;

    // Act
    const standing = asksStandingOf([file], null);

    // Assert
    expect(standing).toStrictEqual({
      open: [
        {
          named: "cl-rp1/1",
          askedOf: DEVALBO,
          askedBy: ASKER,
          kind: "decide",
          question: "land it?",
          askedOn: "2026-12-23",
          holdsUp: "slice-002's start, and slice-003's.",
        },
      ],
      lacking: [],
      later: [],
    });
  });

  it("is its file's asker's, with no asker in its heading, and its plain lines are read", () => {
    // Arrange
    const file = fileOf(
      text("## ask 12. land it?"),
      text("Kind:       do\nAsked:      2026-12-24, 14:00 UTC\nBlocks:     nothing"),
    );

    // Act
    const { open } = asksStandingOf([file], null);

    // Assert
    expect(open).toMatchObject([
      { named: "cl-rp1/12", kind: "do", askedOn: "2026-12-24", holdsUp: "nothing" },
    ]);
  });
});

describe("an open ask that can't be read whole", () => {
  it("is listed with what it lacks: a line that isn't there, has nothing, or can't be read", () => {
    // Arrange
    const file = fileOf(
      text("### cl-rp1 ask 10: none of them"),
      text("- **Why:** it is."),
      text("### cl-rp1 ask 2: - open"),
      text("- **Kind:** think.\n- **Asked:** 2026-13-45.\n- **Blocks:**\n- **How:** read."),
      text("### cl-rp1 ask 3: one"),
      text("- **Kind:** read\n- **Asked:** 2026-12-24"),
    );

    // Act
    const { open, lacking } = asksStandingOf([file], null);

    // Assert
    expect(open).toStrictEqual([]);
    expect(lacking.map(({ named, lacks, question }) => [named, lacks, question])).toStrictEqual([
      ["cl-rp1/2", ["Kind", "Asked", "Blocks"], "it has no question in its heading"],
      ["cl-rp1/3", ["Blocks"], "one"],
      ["cl-rp1/10", ["Kind", "Asked", "Blocks"], "none of them"],
    ]);
  });
});

describe("which are shown", () => {
  const on = (day: FileText) => text(BODY.replace("2026-12-23", day));
  const file = fileOf(
    text("### cl-rp1 ask 10: b"),
    on(text("2026-12-24")),
    text("### cl-rp1 ask 9: a"),
    on(text("2026-12-24")),
    text("### cl-rp1 ask 11: c"),
    on(text("2026-12-20")),
    text("### cl-rp1 ask 20: d - later"),
    text("### cl-rp1 ask 5: e - later"),
  );

  it("is the oldest first, and by name in a day; those put by, by name", () => {
    // Arrange
    const files = [file];

    // Act
    const { open, later } = asksStandingOf(files, null);

    // Assert
    expect(open.map(({ named }) => named)).toStrictEqual(["cl-rp1/11", "cl-rp1/9", "cl-rp1/10"]);
    expect(later).toStrictEqual(["cl-rp1/5", "cl-rp1/20"]);
  });

  it("is one agent's alone, asked for", () => {
    // Arrange
    const files = [file, { ...file, askedOf: ASKER, text: askOf(text("mine"), BODY).text }];

    // Act
    const { open } = asksStandingOf(files, ASKER);

    // Assert
    expect(open).toMatchObject([{ askedOf: ASKER, question: "mine" }]);
  });
});

describe("one ask, whole", () => {
  const first = text(`### cl-rp1 ask 1: land it? - done 2026-12-24
${BODY}
#### What it costs

nothing`);
  const file = fileOf(first, text("\n### Notes\n\nnot an ask's\n\n### cl-rp1 ask 2: next"));

  it("is as it's written, closed or not, to the next heading of its level", () => {
    // Arrange
    const named = askNamedSchema.parse("cl-rp1/1");

    // Act
    const whole = askWhole([file], named);

    // Assert
    expect(whole).toBe(first);
  });

  it("is null for one that isn't there", () => {
    // Arrange
    const named = askNamedSchema.parse("cl-rp1/3");

    // Act
    const whole = askWhole([file], named);

    // Assert
    expect(whole).toBeNull();
  });
});

describe("an ask headed a level below the one before it", () => {
  it("is an ask of its own", () => {
    // Arrange
    const file = fileOf(text("## cl-rp1 ask 1: one - done"), text("### cl-rp1 ask 2: two"), BODY);

    // Act
    const { open } = asksStandingOf([file], null);
    const whole = askWhole([file], askNamedSchema.parse("cl-rp1/1"));

    // Assert
    expect(open).toMatchObject([{ named: "cl-rp1/2" }]);
    expect(whole).toBe("## cl-rp1 ask 1: one - done");
  });
});

describe("an ask with a command block", () => {
  it.each([
    ["backticks", "```sh\n# the first\n```"],
    ["tildes", "~~~\n# the first\n~~~"],
    ["one block's fence in a longer one's", "````md\n```\n# the first\n```\n# more\n````"],
    ["an answer in it", "```\n- **Answered:** yes\n```"],
    ["in a list", "- so:\n\n  ```sh\n# the first\n  ```"],
  ])("goes on after it: %s", (_, block) => {
    // Arrange
    const file = askOf(text("run this?"), text(`\n${block}\n${BODY}`));

    // Act
    const { open } = asksStandingOf([file], null);
    const whole = askWhole([file], askNamedSchema.parse("cl-rp1/1"));

    // Assert
    expect(open).toMatchObject([{ named: "cl-rp1/1", holdsUp: "slice-002's start." }]);
    expect(whole).toBe(`### cl-rp1 ask 1: run this?\n\n${block}\n${BODY}`.trimEnd());
  });

  it("is read between two of them", () => {
    // Arrange
    const block = "```sh\n# a line\n```";
    const file = askOf(text("run these?"), text(`\n${block}\n${BODY}\n${block}\n`));

    // Act
    const { open } = asksStandingOf([file], null);

    // Assert
    expect(open).toMatchObject([{ named: "cl-rp1/1", holdsUp: "slice-002's start." }]);
  });

  it("hides no ask after it, its fence left open", () => {
    // Arrange
    const file = fileOf(
      text(`### cl-rp1 ask 1: one\n\n\`\`\`sh\necho one\n${BODY}`),
      text(`### cl-rp1 ask 2: two\n\n\`\`\`sh\necho two\n\`\`\`\n${BODY}`),
    );

    // Act
    const { open } = asksStandingOf([file], null);

    // Assert
    expect(open).toMatchObject([{ named: "cl-rp1/1" }, { named: "cl-rp1/2" }]);
  });
});

describe("a heading that isn't an ask's", () => {
  it("is no ask, its first word nobody's name", () => {
    // Arrange
    const file = fileOf(text("## What? ask 3 was about"), BODY);

    // Act
    const standing = asksStandingOf([file], null);

    // Assert
    expect(standing).toStrictEqual({ open: [], lacking: [], later: [] });
  });
});
