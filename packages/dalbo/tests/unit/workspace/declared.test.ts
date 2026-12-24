import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { DeclaredSection } from "../../../src/workspace/config.contract.ts";
import { sectionNameSchema } from "../../../src/workspace/config.contract.ts";
import { declared } from "../../../src/workspace/declared.ts";
import { EVERY_SECTION } from "../../../src/workspace/sections/every.ts";
import { SHOWING, says, WAITING } from "./sections.ts";

/** A section as the list has it (slice-043, CONFIG-02 and 04). */

const waiting = declared(WAITING);
const showing = declared(SHOWING);
type InFile = Parameters<DeclaredSection["standing"]>[0];
const nowIn = ({ standing }: DeclaredSection, inFile: InFile) =>
  standing(inFile).settings.map(({ now }) => [now?.shown, now?.from]);

describe("a section's settings, over what's shipped", () => {
  it("are as shipped with none in the file, and one that's there is the file's", () => {
    expect(nowIn(waiting, {})).toEqual([
      ["3", "shipped"],
      ["30", "shipped"],
      ["null", "shipped"],
    ]);
    expect(nowIn(waiting, { looks: 2 })[0]).toEqual(["2", "file"]);
    expect(waiting.standing({ looks: 2 })).toMatchObject({
      settings: [{ name: "testWaiting.looks", shipped: "3", comesTo: "60 s" }, {}, {}],
      problems: [],
    });
  });

  it("replaces one that's an object whole, and takes a null that it may be", () => {
    expect(nowIn(showing, { sizes: { wide: 20 } })[1]).toEqual(['{"wide":20}', "file"]);
    expect(waiting.standing({ note: null }).problems).toEqual([]);
    expect(nowIn(waiting, { note: null })[2]).toEqual(["null", "file"]);
  });

  it("says each thing wrong by name, one beside another", () => {
    const { problems } = waiting.standing({ looks: 0, every: null, look: 1 });
    expect(problems).toMatchObject([
      { is: "wrong", setting: "testWaiting.looks", shown: "0" },
      { is: "wrong", setting: "testWaiting.every", shown: "null" },
      { is: "not-known", found: "testWaiting.look" },
    ]);
    expect(showing.standing({ sizes: { wide: "x" } }).problems).toMatchObject([
      { is: "wrong", why: "wide: Invalid input: expected number, received string" },
    ]);
  });
});

describe("a section's settings held to one another, or not settings at all", () => {
  it("holds one in the file to a shipped one that isn't in it, and says so beside a name not known", () => {
    const together = { is: "not-together", section: "testWaiting", why: "over 100 seconds in all" };
    expect(waiting.standing({ looks: 9 })).toMatchObject({
      settings: [{ comesTo: null }, {}, {}],
      problems: [together],
    });
    expect(waiting.standing({ looks: 9, look: 1 }).problems).toMatchObject([
      { is: "not-known" },
      together,
    ]);
  });

  it("refuses a section that isn't settings by name, null too", () => {
    for (const inFile of [null, [], "on"]) {
      expect(waiting.standing(inFile)).toEqual({
        settings: [],
        problems: [{ is: "not-json", why: "testWaiting isn't settings by name" }],
      });
    }
  });
});

describe("a section as it's declared (CONFIG-04)", () => {
  const name = sectionNameSchema.parse("testFilled");

  it("is refused when its shape would fill a setting in, or let it be left out", () => {
    const filled = { looks: z.int().default(3) };
    const left = { looks: z.int().optional() };
    const refused = /testFilled\.looks would be filled in by its shape/u;
    expect(() =>
      declared<typeof filled>({
        name,
        schema: z.strictObject(filled),
        shipped: () => ({ looks: 3 }),
        about: { looks: says },
      }),
    ).toThrow(refused);
    expect(() =>
      declared<typeof left>({
        name,
        schema: z.strictObject(left),
        shipped: () => ({}),
        about: { looks: says },
      }),
    ).toThrow(refused);
  });

  it("ships what its own shape takes, each of dalbo's, no two of one name", () => {
    for (const { standing } of EVERY_SECTION) expect(standing({}).problems).toEqual([]);
    const names = EVERY_SECTION.map((each) => each.name);
    expect(new Set(names).size).toBe(names.length);
    expect(EVERY_SECTION.flatMap(({ standing }) => standing({}).settings)).toMatchObject([
      { name: "featureFlags.messagePages", comesTo: null },
      { name: "branchNaming.nameRules", comesTo: "6 rules" },
      {
        name: "branchNaming.branchKinds",
        comesTo: "main, slice, candidate, records, squashed, unclassified",
      },
    ]);
  });

  it("says none for no branch kinds", () => {
    const naming = EVERY_SECTION.find((each) => each.name === "branchNaming");
    expect(naming?.standing({ branchKinds: {} }).settings.at(-1)?.comesTo).toBe("none");
  });
});
