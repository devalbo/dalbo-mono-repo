import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import { type ConfigSection, sectionNameSchema } from "#src/workspace/config.contract.ts";
import { declared } from "#src/workspace/declared.ts";
import { judge } from "#src/workspace/judge.ts";
import { SECTIONS } from "#src/workspace/sections/every.ts";
import { ABSENT, pagesShape, says } from "./given.ts";

/** CONFIG-04 (slice-043): the sections dalbo has, and what one has to say to be let in the list. */

const shownAs = <Shape extends z.ZodRawShape>(shown: Shape) => z.strictObject(shown);
const name = sectionNameSchema.parse("testPages");

describe("CONFIG-04: every section declared", () => {
  it("has a name no other has, the flags and the branches among them", () => {
    // Act
    const names = SECTIONS.map((section) => section.name);

    // Assert
    expect(new Set(names).size).toBe(names.length);
    expect(names).toStrictEqual(expect.arrayContaining(["featureFlags", "branchNaming"]));
  });

  it.each(SECTIONS.map((section) => ({ name: section.name, section })))(
    "$name: what's shipped passes its own shape, each setting said and as shipped",
    ({ section }) => {
      // Act
      const { settings, problems } = judge([section], ABSENT, ABSENT).shown;

      // Assert
      expect(problems).toStrictEqual([]);
      expect(settings.length).toBeGreaterThan(0);
      expect(settings.filter(({ now, shipped }) => now?.shown !== shipped)).toStrictEqual([]);
      expect(settings.filter(({ now }) => now?.from !== "shipped")).toStrictEqual([]);
    },
  );

  it("doesn't compile with a setting's lines missing", () => {
    // Assert: each of these fails the typecheck, not the run
    type About = ConfigSection<typeof pagesShape>["about"];
    expectTypeOf({ shown: says }).toExtend<About>();
    expectTypeOf({}).not.toExtend<About>();
  });
});

describe("CONFIG-04: declared refuses a shape that would fill a setting in by itself", () => {
  it.each([
    ["a default", z.boolean().default(true)],
    ["a default with a brand over it", z.boolean().default(true).brand("TestShown")],
    ["a default given before it's read", z.boolean().prefault(true)],
    ["a value for whatever is wrong", z.boolean().catch(true)],
    ["one that may be left out", z.boolean().optional()],
    ["one that may be left out or null", z.boolean().nullish()],
    ["one that may be anything", z.unknown()],
  ])("%s, naming the setting", (_which, shown) => {
    // Arrange
    const schema = shownAs({ first: z.boolean(), shown });

    // Act, Assert
    expect(() =>
      declared({
        name,
        schema,
        shipped: () => schema.parse({ first: true, shown: true }),
        about: { first: says, shown: says },
      }),
    ).toThrow(/testPages\.shown/u);
  });

  it("takes one that may be null, since that has to be written", () => {
    // Arrange
    const schema = shownAs({ shown: z.boolean().nullable() });
    const section = declared({
      name,
      schema,
      shipped: () => ({ shown: null }),
      about: { shown: says },
    });

    // Act, Assert
    expect(section.standing({ shown: null }).problems).toStrictEqual([]);
  });
});
