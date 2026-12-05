import { describe, expect, it } from "vitest";
import {
  renderHandOff,
  renderHandOffs,
  renderMessages,
  renderSigned,
  renderSlots,
} from "../../../src/cli/renderCoord.ts";
import { SLOT_FACTS } from "../../helpers/coordFacts.ts";

describe("renderCoord", () => {
  it("says when a fact was already there", () => {
    expect(renderSigned("sent", { id: "abcdefghij", written: false })).toBe(
      "dalbo: sent abcdefgh (already there)",
    );
  });

  it("shows a hand-off whose author or reviewer isn't known, with no slice", () => {
    const view = {
      id: "h1",
      by: null,
      branch: "b",
      head: "abc1234ff",
      risk: "high",
      slice: null,
      note: null,
      at: "t",
      check: "docs-only",
      words: null,
      tests: null,
      mergeNote: null,
      verdict: "approved",
      reviewer: null,
      stale: false,
      state: "approved",
    } as const;
    expect(renderHandOffs([view])).toBe("h1  b@abc1234  high risk  by ?  approved  approved by ?");
  });

  it("shows an ack without a note as its agent alone", () => {
    const message = {
      id: "m1",
      from: "a",
      to: "all",
      slice: null,
      replyTo: null,
      body: "hi",
      at: "t",
      acks: [{ by: "b", at: "t", note: null }],
    };
    expect(renderMessages([message], "")).toBe("m1  t  a → all\n    hi\n    acked by b");
  });
});

describe("renderSlots", () => {
  it("shows who waits in line for a slot", () => {
    const { type: _type, ...waiting } = SLOT_FACTS.waiting;
    const view = {
      resource: "run",
      slots: 2,
      category: null,
      note: null,
      defined: true,
      held: [],
      waiters: [{ ...waiting, id: "w1", author: null }],
    };
    expect(renderSlots([view])).toBe("run  2 slots, 0 held\n    waiting: clanker-c8");
  });
});

describe("renderHandOff", () => {
  it("shows a hand-off nobody signed, with every field it has", () => {
    const text = renderHandOff({
      id: "h1",
      by: null,
      branch: "b",
      head: "abc1234ff",
      risk: "high",
      slice: "slice-001",
      note: "what it does",
      check: "run-1",
      words: 'the user: "go"',
      tests: "searched",
      mergeNote: "after 282",
      at: "t",
      verdict: null,
      reviewer: null,
      stale: false,
      state: "handed-off",
      files: [],
      areas: [],
      movedTo: null,
    });
    expect(text.split("\n")).toEqual([
      "h1  b@abc1234ff  handed-off",
      "by ?, t; high risk; slice slice-001",
      "check: run-1",
      "what: what it does",
      'words: the user: "go"',
      "tests: searched",
      "for the merge: after 282",
      "changes: 0 files, +0 -0; areas: -",
      "its branch is still at the head handed off",
    ]);
  });
});
