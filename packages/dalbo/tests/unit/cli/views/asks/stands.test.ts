import { type FileText, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { asksStandingOf } from "#src/pages/views/asks/asksRead.ts";
import { askOf, BODY } from "./asksText.ts";

/** slice-046b, Design 2: whether an ask is open, by its heading, then by its body. */

/** Where cl-rp1's ask 1 is put. */
const standing = (heading: FileText, body?: FileText) => {
  const { open, later } = asksStandingOf([askOf(heading, body ?? BODY)], null);
  if (later.length > 0) return "later";
  return open.length > 0 ? "open" : "closed";
};
const text = fileTextSchema.parse.bind(fileTextSchema);

describe("an ask's heading", () => {
  it.each([
    "land it? - done",
    "land it? – closed",
    "land it? (answered)",
    "land it?  dropped",
    "land it? | done",
    "land it? - Done 2026-12-15 18:27",
    "land it? (done 2026-12-20 17:48 UTC)",
    "land it? - done 2026-12-12 18:08, `7a24ee9`",
    "land it? - answered, 2026-12-24",
  ])("closes it: %s", (heading) => {
    // Arrange
    const asked = text(heading);

    // Act
    const stands = standing(asked);

    // Assert
    expect(stands).toBe("closed");
  });

  it.each([
    "which slices are closed?",
    "which are left - done ones, or closed ones?",
    "is it (done by a script) kept?",
    "land it? - open",
    "land it?",
    "the day's work isn't done",
  ])("leaves it open: %s", (heading) => {
    // Arrange
    const asked = text(heading);

    // Act
    const stands = standing(asked);

    // Assert
    expect(stands).toBe("open");
  });
});

describe("an ask's heading, over its body", () => {
  it("puts it by for later, whatever its body says", () => {
    // Arrange
    const body = text(`${BODY}- **Answered:** 2026-12-24, "ask me again".`);

    // Act
    const stands = standing(text("summarize it? - later"), body);

    // Assert
    expect(stands).toBe("later");
  });

  it("that says open is open, whatever its body says", () => {
    // Arrange
    const body = text(`${BODY}- **Answered:** 2026-12-24, "yes".`);

    // Act
    const stands = standing(text("land it? - open"), body);

    // Assert
    expect(stands).toBe("open");
  });
});

describe("an ask's body, where its heading doesn't say", () => {
  it.each([
    ["- **Answered:** 2026-12-24, (a).", "closed"],
    ['- **Answered:** "1, then bring it up at retro".', "closed"],
    ['- **Answered,** devalbo, 2026-12-24: "yes".', "closed"],
    ["- **Answered** (devalbo, 2026-12-24).", "closed"],
    ["Answered 2026-12-24, yes.", "closed"],
    ["Answer: yes.", "closed"],
    ["- **Closed:** 2026-12-24.", "closed"],
    ["- **Answered in part:** 2026-12-24.", "open"],
    ["- **Answered, in part:** 2026-12-24.", "open"],
    ["- **Answered, 1:** 2026-12-24.", "open"],
    ["- **Answered, 1 and 3:** 2026-12-24.", "open"],
    ["- **Answered 12:** yes.", "open"],
    ["- **Answered** in part: the second.", "open"],
    ["- **Answered**, in part: the second.", "open"],
    ["- **Answered:** in part, the second.", "open"],
    ["- **Answered** (in part): the second.", "open"],
    ["- **Answered**, 1: yes.", "open"],
    ["- **Answered** 2: yes.", "open"],
    ["- **Answer to 1, 2, 3 and 8:** taken.", "open"],
    ["- **Answer for 2:** taken.", "open"],
    ["- **Answered 2026-12-24, in part:** the first.", "open"],
    ["- **Answered 2026-12-24 (UTC), in part:** the first.", "open"],
    ["- **Answered (1):** keep.", "open"],
    ["- **Answered 2026-12-24, 1 and 3:** yes.", "open"],
    ["- **Answered:** 1, keep all.", "closed"],
    ["- **Answered 2026-12-24 17:30 UTC:** yes.", "closed"],
    ["- **Answered:** yes: the rest in part goes with it.", "closed"],
    ["- **Answer to cl-ops1:** yes.", "closed"],
    ["- **Answered** 2026-12-24, yes.", "closed"],
    ["  Answered by nobody yet.", "open"],
    ["- **Why:** it's to be Closed soon.", "open"],
  ])("%s: %s", (line, stands) => {
    // Arrange
    const body = text(`${BODY}${line}\n`);

    // Act
    const found = standing(text("land it?"), body);

    // Assert
    expect(found).toBe(stands);
  });
});
