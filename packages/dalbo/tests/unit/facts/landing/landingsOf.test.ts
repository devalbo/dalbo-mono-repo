import { describe, expect, it } from "vitest";
import type { SliceId } from "dalbo-facts";
import { landingsOf } from "#src/facts/landing/landingsOf.ts";
import { begun, factsOf, gitWith, idsOf, type SliceKept, unbegun } from "./keptRows.ts";

/** Many slices asked together: what each is on is found first, and each has its own answer (slice-059, Designs 4 to 8). */

type Work = Parameters<typeof gitWith>[0];

const TOP = begun("slice-023", "landed-on-main", "main");
const MIDDLE = begun("slice-023a", "landed-on-parent", "slice-023-x");
const LOW = begun("slice-023a1", "landed-on-parent", "slice-023a-x");
const UP_TO: Work = { "slice-023a-x": "on-started-on", "slice-023a1-x": "on-started-on" };

/** What's answered of `asked` alone, over `slices` and what git has of their branches. */
const answersOf = async (slices: readonly SliceKept[], work: Work, asked: readonly SliceId[]) => {
  const found = await landingsOf(gitWith(work), factsOf(...slices), asked);
  return found.map(({ slice, landing }) => ({ slice, landing }));
};

describe("a slice on one that's on another", () => {
  it("is on main once the one at the top is, though that alone was asked of neither", async () => {
    // Act
    const found = await answersOf(
      [TOP, MIDDLE, LOW],
      { ...UP_TO, "slice-023-x": "on-main" },
      idsOf("slice-023a1"),
    );

    // Assert
    const landing = { is: "landed-on-main", whole: "all-there" };
    expect(found).toStrictEqual([{ slice: "slice-023a1", landing }]);
  });

  it("is on the one next to it while the one at the top is being built", async () => {
    // Arrange
    const building = begun("slice-023", "building", "main");

    // Act
    const found = await answersOf(
      [building, MIDDLE, LOW],
      { ...UP_TO, "slice-023-x": "own-work" },
      idsOf("slice-023a1"),
    );

    // Assert
    const landing = { is: "landed-on-slice", on: "slice-023a", whole: "all-there" };
    expect(found).toStrictEqual([{ slice: "slice-023a1", landing }]);
  });
});

describe("a slice begun on another's branch, or on no slice's", () => {
  it("asks the one whose branch it is, where its parent would say otherwise", async () => {
    // Arrange
    const other = begun("slice-023a", "building", "main");
    const asked = begun("slice-023e", "landed-on-parent", "slice-023a-x");

    // Act
    const found = await answersOf(
      [TOP, other, asked],
      { "slice-023-x": "on-main", "slice-023a-x": "own-work", "slice-023e-x": "on-started-on" },
      idsOf("slice-023e"),
    );

    // Assert
    const landing = { is: "landed-on-slice", on: "slice-023a", whole: "all-there" };
    expect(found).toStrictEqual([{ slice: "slice-023e", landing }]);
  });

  it("asks its parent where it began on a candidate's branch", async () => {
    // Arrange
    const asked = begun("slice-023e", "landed-on-parent", "candidate/main/1");

    // Act
    const found = await answersOf([TOP, asked], { "slice-023-x": "on-main" }, idsOf("slice-023e"));

    // Assert
    const landing = { is: "landed-on-main", whole: "not-known" };
    expect(found).toStrictEqual([{ slice: "slice-023e", landing }]);
  });
});

describe("slices asked together", () => {
  it("are answered in the order asked, one nobody has written of not started", async () => {
    // Act
    const found = await answersOf(
      [TOP, unbegun("slice-030", "dropped")],
      { "slice-023-x": "on-main" },
      idsOf("slice-030", "slice-099", "slice-023"),
    );

    // Assert
    expect(found).toStrictEqual([
      { slice: "slice-030", landing: { is: "dropped" } },
      { slice: "slice-099", landing: { is: "not-started" } },
      { slice: "slice-023", landing: { is: "landed-on-main", whole: "all-there" } },
    ]);
  });

  it("end where two were each begun on the other's branch, each on the other", async () => {
    // Arrange
    const one = begun("slice-023a", "landed-on-parent", "slice-023b-x");
    const other = begun("slice-023b", "landed-on-parent", "slice-023a-x");

    // Act
    const found = await answersOf(
      [one, other],
      { "slice-023a-x": "on-started-on", "slice-023b-x": "on-started-on" },
      idsOf("slice-023a", "slice-023b"),
    );

    // Assert
    const whole = "all-there";
    expect(found).toStrictEqual([
      { slice: "slice-023a", landing: { is: "landed-on-slice", on: "slice-023b", whole } },
      { slice: "slice-023b", landing: { is: "landed-on-slice", on: "slice-023a", whole } },
    ]);
  });
});

describe("each slice asked of", () => {
  it("says the way to its answer", async () => {
    // Act
    const [found] = await landingsOf(gitWith({}), factsOf(), idsOf("slice-099"));

    // Assert
    expect(found?.by).toStrictEqual([
      { asked: "is-it-a-purpose", got: "no" },
      { asked: "what-is-said", got: "open" },
      { asked: "is-a-start-kept-of-one-open", got: "no" },
    ]);
  });
});

describe("a start kept with no plan", () => {
  const start: SliceKept["start"] = { branch: "slice-023-x", onto: "main", plan: "no plan" };

  it("is thrown for a slice that isn't a purpose's, naming it: no command can make one", async () => {
    // Act
    const asking = answersOf(
      [{ slice: "slice-023", state: "building", start }],
      { "slice-023-x": "own-work" },
      idsOf("slice-023"),
    );

    // Assert
    await expect(asking).rejects.toThrow("slice-023");
  });

  it("is a purpose subslice's own way, which is answered", async () => {
    // Act
    const found = await answersOf(
      [{ slice: "slice-023.verification", state: "building", start }],
      {},
      idsOf("slice-023.verification"),
    );

    // Assert
    const landing = { is: "purpose", of: "slice-023" };
    expect(found).toStrictEqual([{ slice: "slice-023.verification", landing }]);
  });
});
