import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { renderSigned, renderSlices } from "../../../src/cli/renderSlices.ts";
import type { SliceView } from "../../../src/commands/sliceView.ts";
import {
  atSchema,
  blobSchema,
  commitSchema,
  planPathSchema,
  sliceIdSchema,
  sliceNameSchema,
} from "../../../src/facts/sliceSchema.ts";
import { factId } from "../../../src/facts/store.ts";
import { sliceFact } from "../../helpers/sliceFacts.ts";

const fact = sliceFact();
const ADDED = shownWords("slice-001 added");
const signed = (sqlite: boolean, evolu: boolean) => ({
  fact,
  id: factId(fact),
  written: { sqlite, evolu },
});

describe("renderSigned", () => {
  it("says which store had the fact already", () => {
    const short = factId(fact).slice(0, 8);
    expect(renderSigned(ADDED, signed(true, true))).toBe(
      `dalbo: slice-001 added ${short} to sqlite and evolu`,
    );
    expect(renderSigned(ADDED, signed(false, true))).toMatch(/ \(already in sqlite\)$/u);
    expect(renderSigned(ADDED, signed(true, false))).toMatch(/ \(already in evolu\)$/u);
    expect(renderSigned(ADDED, signed(false, false))).toMatch(/ \(already in both\)$/u);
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
      at: atSchema.parse("2026-12-05T23:00:00.000Z"),
    } as const;
    expect(renderSlices([view])).toBe("slice-005  building  -  (not added)");
  });
});

/** slice-003, planned, its branch as `branch` says. */
const view = (branch: SliceView["branch"]): SliceView => ({
  slice: sliceIdSchema.parse("slice-003"),
  name: sliceNameSchema.parse("start it"),
  parent: null,
  plan: planPathSchema.parse("docs/dalbo/plans/slice-003-start-it.md"),
  started: null,
  branch,
  state: "planned",
  owner: null,
  note: null,
  at: atSchema.parse("2026-12-06T12:00:00.000Z"),
});

describe("renderSlices: a started slice's branch", () => {
  const line = "slice-003  planned  -  start it  plan docs/dalbo/plans/slice-003-start-it.md";
  const FILE = {
    path: planPathSchema.parse("docs/dalbo/plans/other.md"),
    blob: blobSchema.parse("3".repeat(40)),
  };
  const COMMIT = commitSchema.parse("1234567".repeat(5).padEnd(40, "0"));

  it("says nothing more when it's made, and what to do when it isn't as it should be", () => {
    expect(renderSlices([view({ kind: "made" })])).toBe(line);
    expect(renderSlices([view({ kind: "not-made" })])).toBe(
      `${line}  started, branch not made: run the git commands slice start printed`,
    );
    expect(renderSlices([view({ kind: "no-commit" })])).toBe(
      `${line}  started, branch has no commit of its own: run the rest of slice start's git commands`,
    );
    expect(renderSlices([view({ kind: "onto-missing" })])).toBe(
      `${line}  started, but the branch it starts on isn't there, so its first commit can't be told`,
    );
    expect(renderSlices([view({ kind: "other-plan", commit: COMMIT, added: [FILE] })])).toBe(
      `${line}  started, branch holds another plan: its first commit 1234567 adds docs/dalbo/plans/other.md`,
    );
    expect(renderSlices([view({ kind: "other-plan", commit: COMMIT, added: [] })])).toBe(
      `${line}  started, branch holds another plan: its first commit 1234567 adds nothing`,
    );
  });
});
