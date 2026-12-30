import {
  noteFreeTextSchema,
  timestampSchema,
  blobSchema,
  branchNameSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
  sliceNameSchema,
  type HeldStore,
  JSONL_FS,
} from "dalbo-facts";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { formatMessage } from "@optique/core/message";
import type { Paint, Say } from "#src/adapters/ports.ts";
import { renderSigned, renderSlices } from "#src/cli/renderSlices.ts";
import type { SliceView } from "#src/commands/sliceView.ts";
import { storeNamed } from "dalbo-store-interface";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";

const fact = sliceAddedFact({});
/** Words as they are, as on a pipe; and marked with their style, to see what's styled how. */
const plain: Paint = (_style, words) => words;
const marked: Paint = (style, words) => shownWords(`<${style}>${words}</${style}>`);
/** Messages said plainly; and marked with what they're said within. */
const say: Say = (said) => shownWords(formatMessage(said, { quotes: false }));
const sayMarked: Say = (said, options) => {
  const words = formatMessage(said, { quotes: false });
  const within = options?.within ?? null;
  return shownWords(within === null ? words : `<${within}>${words}</${within}>`);
};
/** As a list with no author named shows them. */
const rendered = (
  views: readonly SliceView[],
  paint: Paint,
  says: Say,
): ReturnType<typeof renderSlices> => renderSlices(views, paint, says, shownWords(""));
const ADDED = shownWords("slice-001 added");
const signed = (into: readonly HeldStore[], written: boolean) => ({
  fact,
  id: idOf(fact, null),
  into: { stores: into.map((store) => storeNamed(store)), pages: false },
  written,
});

describe("renderSigned", () => {
  it("says the stores it went to, each one for parity, and when they had it already (002a2)", () => {
    // Arrange
    const short = idOf(fact, null).slice(0, 8);

    // Act, Assert
    expect(renderSigned(ADDED, signed(["sqlite", "evolu"], true))).toBe(
      `dalbo: slice-001 added ${short} to sqlite and evolu`,
    );
    expect(renderSigned(ADDED, signed(["sqlite", "evolu"], false))).toBe(
      `dalbo: slice-001 added ${short} to sqlite and evolu (already there)`,
    );
    expect(renderSigned(ADDED, signed(["sqlite", "evolu", JSONL_FS], true))).toBe(
      `dalbo: slice-001 added ${short} to sqlite, evolu and jsonl-fs`,
    );
    expect(renderSigned(ADDED, signed(["sqlite"], true))).toMatch(/ to sqlite$/u);
    expect(renderSigned(ADDED, signed(["evolu"], false))).toMatch(/ to evolu \(already there\)$/u);
  });
});

describe("renderSlices", () => {
  it("names a slice that was only updated, never added, as not added", () => {
    // Arrange
    const updated: SliceView = {
      slice: sliceIdSchema.parse("slice-005"),
      name: null,
      parent: null,
      plan: null,
      started: null,
      branch: null,
      state: "building",
      owner: null,
      note: null,
      at: timestampSchema.parse("2026-12-05T23:00:00.000Z"),
      added: null,
    };

    // Act, Assert
    expect(rendered([updated], plain, say)).toBe("slice-005  building  -  (not added)");
  });
});

const PLAN = planPathSchema.parse("docs/dalbo/plans/slice-003-start-it.md");

/** slice-003, planned, started on `main`, its branch as `branch` says. */
const view = (branch: SliceView["branch"]): SliceView => ({
  slice: sliceIdSchema.parse("slice-003"),
  name: sliceNameSchema.parse("start it"),
  parent: null,
  plan: PLAN,
  started: {
    branch: branchNameSchema.parse("slice-003-start-it"),
    onto: branchNameSchema.parse("main"),
    plan: { path: PLAN, blob: blobSchema.parse("4".repeat(40)) },
    at: timestampSchema.parse("2026-12-06T12:00:00.000Z"),
  },
  branch,
  state: "planned",
  owner: null,
  note: null,
  at: timestampSchema.parse("2026-12-06T12:00:00.000Z"),
  added: null,
});

describe("renderSlices: a started slice's branch", () => {
  const line = "slice-003  planned  -  start it  plan docs/dalbo/plans/slice-003-start-it.md";
  const FILE = {
    path: planPathSchema.parse("docs/dalbo/plans/other.md"),
    blob: blobSchema.parse("3".repeat(40)),
  };
  const COMMIT = commitSchema.parse("1234567".repeat(5).padEnd(40, "0"));

  it("says nothing more when it's made, or when no start is given with it", () => {
    // Act, Assert
    expect(rendered([view({ kind: "made", changed: false })], plain, say)).toBe(line);

    // Arrange
    const unstarted = { ...view({ kind: "not-made" }), started: null };

    // Act, Assert
    expect(rendered([unstarted], plain, say)).toBe(line);
  });

  it("names the branch, what was expected and found, and what to do, when it isn't as it should be", () => {
    // Act, Assert
    expect(rendered([view({ kind: "not-made" })], plain, say)).toBe(
      `${line}\n  started, but branch slice-003-start-it isn't made\n    run the git commands below`,
    );
    expect(rendered([view({ kind: "no-commit" })], plain, say)).toBe(
      `${line}\n  started, but branch slice-003-start-it has no commit of its own on main\n    switch to it and commit its plan docs/dalbo/plans/slice-003-start-it.md, as the git commands below do`,
    );
    expect(rendered([view({ kind: "onto-missing" })], plain, say)).toBe(
      `${line}\n  started on main, but there's no branch main now, so the first commit on slice-003-start-it can't be told\n    bring main back`,
    );
    expect(
      rendered([view({ kind: "other-plan", commit: COMMIT, added: [FILE] })], plain, say),
    ).toBe(
      `${line}\n  started, but the first commit on slice-003-start-it (1234567) adds docs/dalbo/plans/other.md\n    not its plan docs/dalbo/plans/slice-003-start-it.md`,
    );
    expect(rendered([view({ kind: "other-plan", commit: COMMIT, added: [] })], plain, say)).toBe(
      `${line}\n  started, but the first commit on slice-003-start-it (1234567) adds nothing\n    not its plan docs/dalbo/plans/slice-003-start-it.md`,
    );
  });
});

/** Says messages wrapped to 40 columns, as a narrow terminal would. */
const narrow: Say = (said, options) => {
  const initialWidth = options?.initialWidth ?? 0;
  const maxWidth = 40 - (options?.margin ?? 0);
  return shownWords(formatMessage(said, { quotes: false, initialWidth, maxWidth }));
};

describe("renderSlices: a plan changed, a slice merged", () => {
  const line = "slice-003  planned  -  start it  plan docs/dalbo/plans/slice-003-start-it.md";

  it("says a plan changed since its start as information, not trouble (Design 8)", () => {
    // Act, Assert
    expect(rendered([view({ kind: "made", changed: true })], marked, sayMarked)).toBe(
      "<id>slice-003</id>  <planned>planned</planned>  -  <free>start it</free>  plan docs/dalbo/plans/slice-003-start-it.md\n  plan changed since its start",
    );
  });

  it("says a slice merged into the branch it started on, and the state to set (Design 12)", () => {
    // Act, Assert
    expect(rendered([view({ kind: "merged" })], plain, say)).toBe(
      `${line}\n  merged into main\n    set its state to landed-on-main: pnpm dalbo slice set slice-003 --state landed-on-main`,
    );

    // Arrange
    const part = {
      ...view({ kind: "merged" }),
      slice: sliceIdSchema.parse("slice-003a"),
      parent: sliceIdSchema.parse("slice-003"),
    };

    // Act, Assert
    expect(rendered([part], plain, say)).toContain(
      "\n      set its state to landed-on-parent: pnpm dalbo slice set slice-003a --state landed-on-parent",
    );
  });
});

describe("renderSlices: what to do, and what's wrong, as they're written", () => {
  it("puts slices' own --author in the command, and none when DALBO_AUTHOR named it (002a2, Design 2)", () => {
    // Arrange
    const merged = view({ kind: "merged" });

    // Act, Assert
    expect(rendered([merged], plain, say)).toMatch(/--state landed-on-main$/u);
    expect(renderSlices([merged], plain, say, shownWords(" --author cl-vk7"))).toMatch(
      /--state landed-on-main --author cl-vk7$/u,
    );
  });

  it("wraps what's wrong under itself, never as what to do (Design 17)", () => {
    // Act
    const said = rendered([view({ kind: "not-made" })], plain, narrow)
      .split("\n")
      .slice(1);

    // Assert
    expect(said).toStrictEqual([
      "  started, but branch",
      "      slice-003-start-it isn't made",
      "    run the git commands below",
    ]);
  });
});

describe("renderSlices: styled", () => {
  it("styles the id, the state, people's words and what's wrong, and nothing else", () => {
    // Arrange
    const noted = {
      ...view({ kind: "not-made" }),
      note: noteFreeTextSchema.parse("waiting on review"),
    };
    const line = [
      "<id>slice-003</id>",
      "<planned>planned</planned>",
      "-",
      "<free>start it</free>",
      "plan docs/dalbo/plans/slice-003-start-it.md",
      "note: <free>waiting on review</free>",
    ].join("  ");

    // Act, Assert
    expect(rendered([noted], marked, sayMarked)).toBe(
      `${line}\n  <trouble>started, but branch slice-003-start-it isn't made</trouble>\n    <trouble>run the git commands below</trouble>`,
    );
  });
});
