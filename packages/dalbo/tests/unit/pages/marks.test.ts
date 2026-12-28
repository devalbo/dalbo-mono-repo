import { describe, expect, it } from "vitest";
import { agentSchema } from "dalbo-facts";
import { markOf, markSchema } from "../../../src/pages/marks.ts";

/** This repo's agents: its five clankers, and devalbo. */
const AGENTS = ["cl-albo1", "cl-ops1", "cl-rp1", "cl-rv1", "cl-vk7", "devalbo"].map((raw) =>
  agentSchema.parse(raw),
);

describe("each agent's mark, from its name's hash (slice-012c, Design 2)", () => {
  it("gives this repo's agents an icon and a colour each, none the same as another's", () => {
    // Act
    const marks = AGENTS.map((agent) => markSchema.parse(markOf(agent)));

    // Assert
    expect(new Set(marks.map(({ icon }) => icon)).size).toBe(AGENTS.length);
    expect(new Set(marks.map(({ color }) => color)).size).toBe(AGENTS.length);
  });

  it("is the same each time, in a browser as in Node: these, pinned", () => {
    // Act, Assert
    expect(Object.fromEntries(AGENTS.map((agent) => [agent, markOf(agent)]))).toEqual({
      "cl-albo1": { icon: "🐿️", color: "#b82ea1" },
      "cl-ops1": { icon: "🐞", color: "#b84e2e" },
      "cl-rp1": { icon: "🐙", color: "#2eb832" },
      "cl-rv1": { icon: "🦋", color: "#2e9cb8" },
      "cl-vk7": { icon: "🐠", color: "#83b82e" },
      devalbo: { icon: "🦜", color: "#b82e60" },
    });
  });
});
