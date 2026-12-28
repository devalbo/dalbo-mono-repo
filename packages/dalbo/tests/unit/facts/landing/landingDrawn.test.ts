import { describe, expect, it } from "vitest";
import { landingDrawn } from "#src/facts/landing/landingDrawn.ts";
import { landingStepSchema } from "#src/facts/landing/landing.contract.ts";
import { answersIn, arrowsIn, boxOf, followed, linesOf, questionsIn } from "./drawingRead.ts";
import { everyWay } from "./everyWay.ts";

/** The landing rule drawn (slice-059, Designs 10 and 11), by the words cl-vk7/687 agreed. */

const RULE = linesOf(landingDrawn(null));

/** Each question, and all it can get, by the contract's own schema. */
const QUESTIONS = landingStepSchema.options.map(({ shape }) => ({
  asked: shape.asked.value,
  gets: shape.got.options,
}));

const ANSWERS = [
  "being-built",
  "branch-not-there",
  "branch-unknown",
  "dropped",
  "landed-on-main",
  "landed-on-main-more-since",
  "landed-on-slice",
  "landed-on-slice-more-since",
  "merged-still-open",
  "not-started",
  "purpose",
];

describe("the rule drawn", () => {
  it("is a flowchart with every question and every answer, each once", () => {
    // Act
    const questions = questionsIn(RULE).toSorted();
    const answers = answersIn(RULE).toSorted();

    // Assert
    expect(RULE[0]).toBe("flowchart TD");
    expect(questions).toStrictEqual(QUESTIONS.map(({ asked }) => asked).toSorted());
    expect(answers).toStrictEqual(ANSWERS);
  });

  it.each(QUESTIONS)("has all $asked can get on its arrows, each once", ({ asked, gets }) => {
    // Act
    const got = arrowsIn(RULE)
      .filter(({ from }) => from === asked)
      .flatMap((arrow) => arrow.got);

    // Assert
    expect(got.toSorted()).toStrictEqual([...gets].toSorted());
  });
});

describe("the rule drawn, and the rule worked out", () => {
  it("can be followed from the first question to its answer, whichever way the rule goes", () => {
    // Arrange
    const ways = everyWay();
    const arrows = arrowsIn(RULE);

    // Act
    const met = ways.map((found) => followed(arrows, found));

    // Assert
    expect(met).toStrictEqual(
      ways.map(({ by, landing }) => [...by.slice(1).map(({ asked }) => asked), boxOf(landing)]),
    );
  });

  it("has no answer the rule never gives, and no arrow it never takes", () => {
    // Act
    const given = new Set(everyWay().map(({ landing }) => boxOf(landing)));
    const taken = new Set(
      everyWay().flatMap(({ by }) => by.map(({ asked, got }) => `${asked} ${got}`)),
    );

    // Assert
    expect([...given].toSorted()).toStrictEqual(ANSWERS);
    expect([...taken].toSorted()).toStrictEqual(
      arrowsIn(RULE)
        .flatMap(({ from, got }) => got.map((one) => `${from} ${one}`))
        .toSorted(),
    );
  });
});

describe("one slice's way drawn", () => {
  it("is the rule with its questions and its answer marked last, and no more", () => {
    // Arrange
    const ways = everyWay();

    // Act
    const drawn = ways.map((found) => linesOf(landingDrawn(found)));

    // Assert
    expect(drawn.map((lines) => lines.slice(0, -2))).toStrictEqual(ways.map(() => RULE));
    expect(drawn.map((lines) => lines.at(-1))).toStrictEqual(
      ways.map(({ by, landing }) => {
        const boxes = [...by.map(({ asked }) => asked), boxOf(landing)];
        return `class ${boxes.join(",")} way`;
      }),
    );
  });

  it("says once how what's marked looks, and the rule alone says nothing of it", () => {
    // Act
    const looks = everyWay().map((found) =>
      linesOf(landingDrawn(found)).filter((line) => line.startsWith("classDef way ")),
    );

    // Assert
    expect(looks.map((lines) => lines.length)).toStrictEqual(looks.map(() => 1));
    expect(RULE.filter((line) => line.startsWith("class"))).toStrictEqual([]);
  });
});
