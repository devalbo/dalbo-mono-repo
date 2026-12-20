import { describe, expect, it } from "vitest";
import {
  becauseFreeTextSchema,
  labelSchema,
  slikNumberSchema,
} from "../../../src/facts/kinds/brands.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { messagePageQuery, slikRowsOf } from "../../../src/pages/sliks.ts";
import { messagePageText } from "../../../src/pages/templates/sliks.ts";
import { SLIK_ROWS } from "./slikFixture.ts";

/**
 * A message page's line for an agent's response, from the page's structure (slice-012c, Design 7):
 * a response with a reason after it, or without one, `accepted` taking none.
 */

const page = messagePageQuery(
  slikRowsOf(SLIK_ROWS),
  agentSchema.parse("cl-vk7"),
  slikNumberSchema.parse(1),
);
if (page === null) throw new Error("the fixture's message 1");

const linesWith = (response: (typeof page.agents)[number]["response"]): readonly string[] =>
  messagePageText({
    ...page,
    agents: page.agents.map((one) => (one.agent.agent === "cl-rv1" ? { ...one, response } : one)),
  }).split("\n");

describe("a response on a message's page (slice-012c, Design 7)", () => {
  it("says a response without a reason as its label alone", () => {
    expect(linesWith({ label: labelSchema.parse("accepted"), because: null })).toContain(
      "- 🦋 cl-rv1: seen Dec 20 10:05; accepted; answered by msg 5, msg 7",
    );
  });

  it("says one with a reason after it", () => {
    expect(
      linesWith({
        label: labelSchema.parse("questioned"),
        because: becauseFreeTextSchema.parse("which head?"),
      }),
    ).toContain(
      "- 🦋 cl-rv1: seen Dec 20 10:05; questioned: which head?; answered by msg 5, msg 7",
    );
  });
});
