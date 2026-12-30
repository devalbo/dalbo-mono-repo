import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { slikNumberSchema, agentSchema } from "dalbo-facts";
import { messagePageQuery, slikRowsOf } from "#src/pages/sliks.ts";
import { relates, type Relation, SLIK_ROWS, written } from "./slikFixture.ts";

/**
 * Answered, on a message's page (slice-012c, rework M1, cl-albo1 msg 527; devalbo for 012d: "A `re`
 * by the agent itself"): a message answers one for an agent only as an `re`, written by that agent.
 * `adds`, `corrects` and the rest never answer, nor another agent's `re`.
 */

const VK7 = agentSchema.parse("cl-vk7");
const FIRST = slikNumberSchema.parse(1);

/** What answered message 1 for `agent`, by number, among the fixture's rows and `more`. */
const answeredFor = (agent: z.input<typeof agentSchema>, ...more: typeof SLIK_ROWS) =>
  messagePageQuery(slikRowsOf([...SLIK_ROWS, ...more]), VK7, FIRST)
    ?.agents.find((one) => one.agent.agent === agent)
    ?.answeredBy.map(({ number }) => number);

/** The relations that answer nothing. */
const NO_ANSWER: readonly Relation[] = ["adds", "corrects", "after", "supersedes"];

describe("answered, an re by the agent itself (slice-012c, M1)", () => {
  it("counts each re cl-rv1 wrote to it, and no other", () => {
    // Act, Assert
    expect(answeredFor("cl-rv1")).toStrictEqual([5, 7]);
  });

  it.each(NO_ANSWER)("never counts an agent's message that %s it", (relation) => {
    // Arrange
    const more = [written("X", "cl-rv1", 8, 40, "more"), relates("x", "X", "A", relation, 40)];

    // Act, Assert
    expect(answeredFor("cl-rv1", ...more)).toStrictEqual([5, 7]);
  });

  it("never counts another agent's re for this one: cl-albo1's msg 4 is cl-albo1's alone", () => {
    // Act, Assert
    expect(answeredFor("cl-albo1")).toStrictEqual([4]);
    expect(answeredFor("cl-rv1")).not.toContain(4);
  });
});
