import { familyBranded, freeText } from "dalbo-brands";
import type { Branded, FreeText } from "dalbo-brands";
import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";

/**
 * A family's brand, shared by many schemas (brand.ts' `familyBranded`, slice-224): on the value a
 * schema parses, so its literal still tells a union apart; recorded on the schema for readers.
 */

const yes = familyBranded("Answer", z.object({ say: z.literal("yes") }));
const no = familyBranded("Answer", z.object({ say: z.literal("no"), why: freeText("why not") }));
const answerSchema = z.discriminatedUnion("say", [yes, no]);
type Answer = z.output<typeof answerSchema>;

/** A yes never parsed by its schema. */
const BARE_YES: { readonly say: "yes" } = { say: "yes" };

/** A brand's name that isn't one, given to the family maker. */
const misnamed = () => familyBranded("answer", z.object({}));

/** Why `answer` was given: none for a yes. */
const whyOf = (answer: Answer): FreeText | "none" => (answer.say === "no" ? answer.why : "none");

describe("a family's brand", () => {
  it("is on what each of its schemas parses, the value itself unchanged", () => {
    // Act
    const parsed = answerSchema.parse({ say: "no", why: "busy" });

    // Assert
    expect(parsed).toStrictEqual({ say: "no", why: "busy" });
    expectTypeOf(parsed).toExtend<Branded<{ readonly say: "yes" | "no" }, "Answer">>();
  });

  it("leaves a union told apart by its literal, narrowing as before", () => {
    // Act
    const why = whyOf(answerSchema.parse({ say: "no", why: "busy" }));

    // Assert
    expect(why).toBe("busy");
  });

  it("refuses a bare value where the family's is wanted", () => {
    // Assert
    expectTypeOf(BARE_YES).not.toExtend<Answer>();
  });

  it("leaves the schema's description of the wire as it was", () => {
    // Assert
    expect(z.toJSONSchema(yes)).toStrictEqual(z.toJSONSchema(z.object({ say: z.literal("yes") })));
  });

  it("is named as every brand is, or refused", () => {
    // Assert
    expect(misnamed).toThrow("isn't a brand's name");
  });
});
