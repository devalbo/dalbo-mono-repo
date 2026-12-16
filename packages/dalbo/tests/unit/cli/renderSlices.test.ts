import { noteFreeTextSchema, timestampSchema } from "../../../src/facts/kinds/brands.ts";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { formatMessage } from "@optique/core/message";
import type { Paint, Say } from "../../../src/adapters/ports.ts";
import { renderSigned, renderSlices } from "../../../src/cli/renderSlices.ts";
import type { SliceView } from "../../../src/commands/sliceView.ts";
import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
  sliceNameSchema,
} from "../../../src/facts/sliceSchema.ts";
import { idOf } from "../../helpers/idOf.ts";
import { sliceAddedFact } from "../../helpers/sliceFacts.ts";
import type { HeldStore } from "../../../src/facts/storeWhere.ts";
import { JSONL_FS } from "../../../src/facts/storeWhere.ts";

const fact = sliceAddedFact();
/** Words as they are, as on a pipe; and marked with their style, to see what's styled how. */
const PLAIN: Paint = (_style, words) => words;
const MARKED: Paint = (style, words) => shownWords(`<${style}>${words}</${style}>`);
/** Messages said plainly; and marked with what they're said within. */
const SAY: Say = (said) => shownWords(formatMessage(said, { quotes: false }));
const SAY_MARKED: Say = (said, { within = null } = {}) => {
  const words = formatMessage(said, { quotes: false });
  return shownWords(within === null ? words : `<${within}>${words}</${within}>`);
};
const ADDED = shownWords("slice-001 added");
const signed = (into: readonly HeldStore[], written: boolean) => ({
  fact,
  id: idOf(fact, null),
  into,
  written,
});

describe("renderSigned", () => {
  it("says the stores it went to, each one for parity, and when they had it already (002a2)", () => {
    const short = idOf(fact, null).slice(0, 8);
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
    const view = {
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
    } as const;
    expect(renderSlices([view], PLAIN, SAY)).toBe("slice-005  building  -  (not added)");
  });
});

const PLAN = planPathSchema.parse("docs/dalbo/plans/slice-003-start-it.md");

/** slice-003, planned, started on `main` (or not, when `started` is false), its branch as `branch` says. */
const view = (branch: SliceView["branch"], started = true): SliceView => ({
  slice: sliceIdSchema.parse("slice-003"),
  name: sliceNameSchema.parse("start it"),
  parent: null,
  plan: PLAN,
  started: started
    ? {
        branch: branchNameSchema.parse("slice-003-start-it"),
        onto: branchNameSchema.parse("main"),
        plan: { path: PLAN, blob: blobSchema.parse("4".repeat(40)) },
        at: timestampSchema.parse("2026-12-06T12:00:00.000Z"),
      }
    : null,
  branch,
  state: "planned",
  owner: null,
  note: null,
  at: timestampSchema.parse("2026-12-06T12:00:00.000Z"),
});

describe("renderSlices: a started slice's branch", () => {
  const line = "slice-003  planned  -  start it  plan docs/dalbo/plans/slice-003-start-it.md";
  const FILE = {
    path: planPathSchema.parse("docs/dalbo/plans/other.md"),
    blob: blobSchema.parse("3".repeat(40)),
  };
  const COMMIT = commitSchema.parse("1234567".repeat(5).padEnd(40, "0"));

  it("says nothing more when it's made, or when no start is given with it", () => {
    expect(renderSlices([view({ kind: "made", changed: false })], PLAIN, SAY)).toBe(line);
    expect(renderSlices([view({ kind: "not-made" }, false)], PLAIN, SAY)).toBe(line);
  });

  it("names the branch, what was expected and found, and what to do, when it isn't as it should be", () => {
    expect(renderSlices([view({ kind: "not-made" })], PLAIN, SAY)).toBe(
      `${line}\n  started, but branch slice-003-start-it isn't made\n    run the git commands below`,
    );
    expect(renderSlices([view({ kind: "no-commit" })], PLAIN, SAY)).toBe(
      `${line}\n  started, but branch slice-003-start-it has no commit of its own on main\n    switch to it and commit its plan docs/dalbo/plans/slice-003-start-it.md, as the git commands below do`,
    );
    expect(renderSlices([view({ kind: "onto-missing" })], PLAIN, SAY)).toBe(
      `${line}\n  started on main, but there's no branch main now, so the first commit on slice-003-start-it can't be told\n    bring main back`,
    );
    expect(
      renderSlices([view({ kind: "other-plan", commit: COMMIT, added: [FILE] })], PLAIN, SAY),
    ).toBe(
      `${line}\n  started, but the first commit on slice-003-start-it (1234567) adds docs/dalbo/plans/other.md\n    not its plan docs/dalbo/plans/slice-003-start-it.md`,
    );
    expect(
      renderSlices([view({ kind: "other-plan", commit: COMMIT, added: [] })], PLAIN, SAY),
    ).toBe(
      `${line}\n  started, but the first commit on slice-003-start-it (1234567) adds nothing\n    not its plan docs/dalbo/plans/slice-003-start-it.md`,
    );
  });
});

/** Says messages wrapped to 40 columns, as a narrow terminal would. */
const narrow: Say = (said, { initialWidth = 0, margin = 0 } = {}) =>
  shownWords(formatMessage(said, { quotes: false, initialWidth, maxWidth: 40 - margin }));

describe("renderSlices: a plan changed, a slice merged", () => {
  const line = "slice-003  planned  -  start it  plan docs/dalbo/plans/slice-003-start-it.md";

  it("says a plan changed since its start as information, not trouble (Design 8)", () => {
    expect(renderSlices([view({ kind: "made", changed: true })], MARKED, SAY_MARKED)).toBe(
      "<id>slice-003</id>  <planned>planned</planned>  -  <free>start it</free>  plan docs/dalbo/plans/slice-003-start-it.md\n  plan changed since its start",
    );
  });

  it("says a slice merged into the branch it started on, and the state to set (Design 12)", () => {
    expect(renderSlices([view({ kind: "merged" })], PLAIN, SAY)).toBe(
      `${line}\n  merged into main\n    set its state to landed-on-main: pnpm dalbo slice set slice-003 --state landed-on-main`,
    );
    const part = {
      ...view({ kind: "merged" }),
      slice: sliceIdSchema.parse("slice-003a"),
      parent: sliceIdSchema.parse("slice-003"),
    };
    expect(renderSlices([part], PLAIN, SAY)).toContain(
      "\n      set its state to landed-on-parent: pnpm dalbo slice set slice-003a --state landed-on-parent",
    );
  });

  it("puts slices' own --author in the command, and none when DALBO_AUTHOR named it (002a2, Design 2)", () => {
    const merged = view({ kind: "merged" });
    expect(renderSlices([merged], PLAIN, SAY)).toMatch(/--state landed-on-main$/u);
    expect(renderSlices([merged], PLAIN, SAY, shownWords(" --author cl-vk7"))).toMatch(
      /--state landed-on-main --author cl-vk7$/u,
    );
  });

  it("wraps what's wrong under itself, never as what to do (Design 17)", () => {
    const said = renderSlices([view({ kind: "not-made" })], PLAIN, narrow)
      .split("\n")
      .slice(1);
    expect(said).toEqual([
      "  started, but branch",
      "      slice-003-start-it isn't made",
      "    run the git commands below",
    ]);
  });
});

describe("renderSlices: styled", () => {
  it("styles the id, the state, people's words and what's wrong, and nothing else", () => {
    const noted = {
      ...view({ kind: "not-made" }),
      note: noteFreeTextSchema.parse("waiting on review"),
    };
    expect(renderSlices([noted], MARKED, SAY_MARKED)).toBe(
      [
        "<id>slice-003</id>",
        "<planned>planned</planned>",
        "-",
        "<free>start it</free>",
        "plan docs/dalbo/plans/slice-003-start-it.md",
        "note: <free>waiting on review</free>",
      ].join("  ") +
        "\n  <trouble>started, but branch slice-003-start-it isn't made</trouble>\n    <trouble>run the git commands below</trouble>",
    );
  });
});
