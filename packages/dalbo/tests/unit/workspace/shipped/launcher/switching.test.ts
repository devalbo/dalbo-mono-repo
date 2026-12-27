import { agentSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { onForSaid, switchAsked, USE_USAGE } from "#src/workspace/shipped/launcher/switching.ts";

/** What `pnpm dalbo:use` is asked, and says (slice-045d, Design 11). */

const [OPS, RV] = [agentSchema.parse("cl-ops1"), agentSchema.parse("cl-rv1")];

describe("switchAsked", () => {
  it.each([
    ["", { is: "look" }],
    ["source", { is: "source" }],
    ["built", { is: "everyone" }],
    ["built --for cl-ops1", { is: "these", agents: [OPS] }],
    ["built --for cl-ops1 cl-rv1", { is: "these", agents: [OPS, RV] }],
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
    "built --for cl-ops1 Not",
    "built --for cl-ops1,cl-rv1",
  ])("knows nothing of %j, so nobody is switched by a slip", (words) => {
    // Act, Assert
    expect(switchAsked(fileTextSchema.parse(words))).toBeNull();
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

  it("says in its usage that --for takes the place of whoever it was on for", () => {
    // Act, Assert
    expect(USE_USAGE).toContain("in place of whoever it was on for");
  });
});
