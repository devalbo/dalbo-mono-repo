import { agentSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { BuiltFor } from "#src/workspace/shipped/builtHere.contract.ts";
import { onAfter, onForSaid, switchAsked } from "#src/workspace/shipped/launcher/switching.ts";

/** What `pnpm dalbo:use` is asked, and says (slice-045d, Design 11). */

const EVERYONE: BuiltFor = { is: "everyone" };
const [OPS, RV] = [agentSchema.parse("cl-ops1"), agentSchema.parse("cl-rv1")];

describe("switchAsked", () => {
  it.each([
    ["", { is: "tell" }],
    ["source", { is: "source", for: EVERYONE }],
    ["source --for cl-ops1", { is: "source", for: { is: "these", agents: [OPS] } }],
    ["built", { is: "built", for: EVERYONE }],
    ["built --for cl-ops1", { is: "built", for: { is: "these", agents: [OPS] } }],
    ["built --for cl-ops1 cl-rv1", { is: "built", for: { is: "these", agents: [OPS, RV] } }],
  ])("takes %j", (words, asked) => {
    // Act, Assert
    expect(switchAsked(fileTextSchema.parse(words))).toStrictEqual(asked);
  });

  it.each([
    "on",
    "source now",
    "built cl-ops1",
    "built --for",
    "built --for ",
    "source --for ",
    "tell",
    "built --for cl-ops1 Not",
    "built --for cl-ops1,cl-rv1",
  ])("knows nothing of %j, so nobody is switched by a slip", (words) => {
    // Act, Assert
    expect(switchAsked(fileTextSchema.parse(words))).toBeNull();
  });
});

describe("onAfter", () => {
  const ops: BuiltFor = { is: "these", agents: [OPS] };
  const rv: BuiltFor = { is: "these", agents: [RV] };
  const both: BuiltFor = { is: "these", agents: [OPS, RV] };

  it.each<[BuiltFor | null, BuiltFor, BuiltFor]>([
    [null, ops, ops],
    [ops, rv, both],
    [both, rv, both],
    [EVERYONE, rv, EVERYONE],
    [ops, EVERYONE, EVERYONE],
  ])("on for %j, built for %j adds them", (before, asked, after) => {
    // Act, Assert
    expect(onAfter(before, { is: "built", for: asked })).toStrictEqual(after);
  });

  it.each<[BuiltFor | null, BuiltFor, BuiltFor | null]>([
    [both, rv, ops],
    [ops, rv, ops],
    [ops, ops, null],
    [null, ops, null],
    [both, EVERYONE, null],
    [EVERYONE, EVERYONE, null],
  ])("on for %j, source for %j takes them off", (before, asked, after) => {
    // Act, Assert
    expect(onAfter(before, { is: "source", for: asked })).toStrictEqual(after);
  });

  it("refuses one taken off while it's on for everyone, since who stays isn't known", () => {
    // Act, Assert
    expect(onAfter(EVERYONE, { is: "source", for: ops })).toBeUndefined();
  });
});

describe("what it says", () => {
  it("names who it's on for, everyone, or nobody", () => {
    // Act
    const [nobody, everyone, these] = [
      onForSaid(null),
      onForSaid({ is: "everyone" }),
      onForSaid({ is: "these", agents: [OPS, RV] }),
    ];

    // Assert
    expect(nobody).toContain("on for nobody");
    expect(everyone).toContain("on for everyone");
    expect(these).toContain("on for cl-ops1, cl-rv1;");
  });
});
