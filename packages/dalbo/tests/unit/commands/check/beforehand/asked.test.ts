import { fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { toolOutputSchema } from "#src/adapters/ports.ts";
import { askedOf, checksBySet, offersIn } from "#src/commands/check/beforehand/asked.ts";
import {
  beforeSchema,
  checksOfferedSchema,
  reviewingSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import { errorOf, plainError, plainResult } from "#tests/helpers/plainError.ts";

/** What `dalbo check` is asked for, and the repo's program for it (slice-003a4, Designs 1, 6 and 8). */

const DIRECT = "to run the checks without dalbo: pnpm check:direct";
const OFFERS = checksOfferedSchema.parse({
  before: ["next-edit", "review"],
  unlessTyped: "next-edit",
  reviewing: ["source-code", "docs"],
  checks: ["lint"],
  places: [],
});
const REVIEW = beforeSchema.parse("review");
const DOCS = reviewingSchema.parse("docs");

describe("the program that runs a repo's checks", () => {
  it("is the root's package.json's to name, whatever else is in it", () => {
    // Arrange
    const manifest = fileTextSchema.parse(
      `{"name":"a-repo","dalbo":{"checksBy":["node","checks.ts"]}}`,
    );

    // Act, Assert
    expect(checksBySet(manifest)).toStrictEqual({ success: true, data: ["node", "checks.ts"] });
  });

  it.each([
    { what: "no package.json", manifest: null },
    { what: "one with nothing of dalbo's", manifest: fileTextSchema.parse(`{"name":"a-repo"}`) },
  ])("is refused for as not set, saying where it's set: $what", ({ manifest }) => {
    // Act
    const refused = plainError(errorOf(checksBySet(manifest)));

    // Assert
    expect(refused.code).toBe("NO_CHECKS_SET");
    expect(refused.message).toMatch(/checksBy[\s\S]*pnpm check:direct/u);
  });

  it.each([
    { what: "no JSON", manifest: "{" },
    { what: "a setting that names none", manifest: `{"dalbo":{}}` },
    { what: "no words", manifest: `{"dalbo":{"checksBy":[]}}` },
    { what: "a setting nobody knows", manifest: `{"dalbo":{"checkBy":["node"]}}` },
  ])("is refused for as wrong, saying what is: $what", ({ manifest }) => {
    // Act
    const set = checksBySet(fileTextSchema.parse(manifest));
    const refused = plainError(errorOf(set));

    // Assert
    expect(refused.code).toBe("CHECKS_NOT_STARTED");
    expect(refused.message).toMatch(/package\.json's "dalbo" isn't[\s\S]*pnpm check:direct/u);
  });
});

describe("what the program offers", () => {
  it("is its answer, one JSON object", () => {
    // Act, Assert
    expect(offersIn(toolOutputSchema.parse(`${JSON.stringify(OFFERS)}\n`))).toStrictEqual({
      success: true,
      data: OFFERS,
    });
  });

  it("is taken with a key dalbo doesn't know passed over", () => {
    // Arrange
    const answer = JSON.stringify({ ...OFFERS, comparing: ["main"] });

    // Act
    const offers = offersIn(toolOutputSchema.parse(answer));

    // Assert
    expect(offers).toStrictEqual({ success: true, data: OFFERS });
  });

  it.each([
    { answer: "hello" },
    { answer: `{"before":[]}` },
    { answer: JSON.stringify({ ...OFFERS, places: undefined }) },
    { answer: JSON.stringify({ ...OFFERS, unlessTyped: "Next Edit" }) },
  ])("is refused where it can't be read: $answer", ({ answer }) => {
    // Act
    const offers = offersIn(toolOutputSchema.parse(answer));
    const refused = plainError(errorOf(offers));

    // Assert
    expect(refused.code).toBe("CHECKS_NOT_STARTED");
    expect(refused.message).toMatch(/answer to --offers[\s\S]*pnpm check:direct/u);
  });
});

describe("what's asked of it", () => {
  it.each([
    { what: "the step typed", before: REVIEW, asked: "review" },
    { what: "the program's own where none is", before: null, asked: "next-edit" },
  ])("is $what", ({ before, asked }) => {
    // Act, Assert
    expect(askedOf(OFFERS, { before, reviewing: [DOCS] })).toStrictEqual({
      success: true,
      data: { before: asked, reviewing: ["docs"] },
    });
  });

  it("is refused for a step it hasn't, with those it has", () => {
    // Act
    const refused = askedOf(OFFERS, { before: beforeSchema.parse("lunch"), reviewing: [] });

    // Assert
    const message = [
      "--before lunch is no step of this repo's checks",
      "its steps: next-edit, review",
      DIRECT,
    ].join("\n");
    expect(plainResult(refused)).toStrictEqual({
      success: false,
      error: { code: "NOT_OFFERED", message },
    });
  });

  it("is refused for what it can't be narrowed to, that alone named", () => {
    // Act
    const reviewing = [DOCS, reviewingSchema.parse("pictures")];
    const refused = askedOf(OFFERS, { before: null, reviewing });

    // Assert
    const message = [
      "--reviewing pictures is nothing this repo's checks can be narrowed to",
      "they can be to: source-code, docs",
      DIRECT,
    ].join("\n");
    expect(plainResult(refused)).toStrictEqual({
      success: false,
      error: { code: "NOT_OFFERED", message },
    });
  });
});
