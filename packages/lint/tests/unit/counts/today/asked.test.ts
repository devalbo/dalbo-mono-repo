import { describe, expect, it } from "vitest";
import { todayAsked } from "#src/counts/today/asked.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";
import type { Words } from "#tests/helpers/written.ts";

/** What `pnpm lists:today` is asked (src/counts/today/asked.ts; slice-047d, Design 7). */

const { approver, at, asked, words } = APPROVAL;
const WHO = ["--approver", approver, "--at", at];
const WHOLE = [...WHO, "--asked", asked, "--words", words];
/** The whole of it but one option, with what that's given. */
const without = (option: Words) => WHOLE.toSpliced(WHOLE.indexOf(option), 2);

describe("what lists:today is asked", () => {
  it("is every list lowered, here, where nothing's said", () => {
    // Act
    const read = todayAsked([]);

    // Assert
    expect(read).toStrictEqual({ values: null, root: "." });
  });

  it("is of another root where one's named", () => {
    // Act
    const read = todayAsked(["/repo"]);

    // Assert
    expect(read).toStrictEqual({ values: null, root: "/repo" });
  });

  it.each(["naked-types", "naked-types.approved.json"])("raises one by its name, %s", (list) => {
    // Act
    const read = todayAsked(["--raise", list, ...WHOLE]);

    // Assert
    expect(read?.values).toStrictEqual({ list: "naked-types.approved.json", approval: APPROVAL });
  });

  it.each([
    ["a list nobody has", ["--raise", "no-such", ...WHOLE]],
    ["a list and no approval", ["--raise", "naked-types"]],
    ["an approval of no list", WHOLE],
    ["an approval without who", ["--raise", "naked-types", ...without("--approver")]],
    ["an approval without when", ["--raise", "naked-types", ...without("--at")]],
    ["an approval without what was asked", ["--raise", "naked-types", ...without("--asked")]],
    ["an approval without their words", ["--raise", "naked-types", ...without("--words")]],
    [
      "a day with no time",
      ["--raise", "naked-types", ...WHOLE.with(WHOLE.indexOf(at), "2026-12-24")],
    ],
    ["words that say nothing", ["--raise", "naked-types", ...WHOLE.with(WHOLE.indexOf(words), "")]],
    ["two roots", ["/one", "/two"]],
    ["an option there isn't", ["--lower"]],
  ])("isn't read where it's %s", (_what, argv) => {
    // Act
    const read = todayAsked(argv);

    // Assert
    expect(read).toBeNull();
  });
});
