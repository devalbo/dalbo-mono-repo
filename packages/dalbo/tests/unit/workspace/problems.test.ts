import { describe, expect, it } from "vitest";
import { judge } from "#src/workspace/judge.ts";
import { ABSENT, holding, NOT_READ, SECTIONS, written } from "./given.ts";

/** CONFIG-02 (slice-043): each way the file can be wrong, by name, and what each setting is where it's right. */

const shownOf = (file: ReturnType<typeof written>, backup: typeof ABSENT) =>
  judge(SECTIONS, file, backup).shown;
/** Each setting's name, value and where it's from, and what it comes to. */
const settingsOf = (file: ReturnType<typeof written>) =>
  Object.fromEntries(
    shownOf(file, ABSENT).settings.map(({ name, now, comesTo }) => [
      name,
      [now?.shown, now?.from, comesTo],
    ]),
  );

describe("CONFIG-02: a file that's right", () => {
  it("has its own settings from the file, and every other as shipped", () => {
    // Act, Assert
    expect(settingsOf(written({ testWaiting: { looks: 5 } }))).toStrictEqual({
      "testWaiting.looks": ["5", "file", "150 s"],
      "testWaiting.everySeconds": ["30", "shipped", null],
      "testPages.shown": ["true", "shipped", null],
      "testKinds.known": ['{"main":true,"slice":true}', "shipped", null],
    });
  });

  it("says a setting is from the file though it's set as it's shipped", () => {
    // Act, Assert
    expect(settingsOf(written({ testPages: { shown: true } }))).toMatchObject({
      "testPages.shown": ["true", "file", null],
    });
  });

  it("says what one comes to by another that's set, itself as shipped", () => {
    // Act, Assert
    expect(settingsOf(written({ testWaiting: { everySeconds: 10 } }))).toMatchObject({
      "testWaiting.looks": ["3", "shipped", "30 s"],
    });
  });

  it("replaces a setting that's an object whole, never merged", () => {
    // Act, Assert
    expect(settingsOf(written({ testKinds: { known: { main: false } } }))).toMatchObject({
      "testKinds.known": ['{"main":false}', "file", null],
    });
  });

  it("says what's shipped beside what's set, and what each setting is", () => {
    // Act
    const { settings } = shownOf(written({ testWaiting: { looks: 5 } }), ABSENT);

    // Assert
    expect(settings[0]).toMatchObject({
      name: "testWaiting.looks",
      shipped: "3",
      about: { does: "what it does", mayBe: "what it may be" },
    });
  });
});

/** Each fault: the file, the one problem it is, and words its line has. */
const FAULTS = [
  ["not read", NOT_READ, { is: "not-read" }, "EACCES"],
  ["not JSON", holding('{ "testPages": '), { is: "not-json" }, "why"],
  ["empty", holding(""), { is: "not-json" }, "why"],
  ["a list", written([]), { is: "not-json" }, "why"],
  ["null", written(null), { is: "not-json" }, "why"],
  ["a section there isn't", written({ testPage: {} }), { is: "not-known" }, "testPage"],
  [
    "a setting there isn't",
    written({ testPages: { show: true } }),
    { is: "not-known" },
    "testPages.show",
  ],
  [
    "a name every object has",
    written({ testPages: { constructor: true } }),
    { is: "not-known" },
    "constructor",
  ],
  [
    "a setting of another kind",
    written({ testPages: { shown: "maybe" } }),
    { is: "wrong", setting: "testPages.shown", shown: '"maybe"' },
    "why",
  ],
  [
    "a setting set to null",
    written({ testPages: { shown: null } }),
    { is: "wrong", setting: "testPages.shown", shown: "null" },
    "why",
  ],
  [
    "two set, wrong together",
    written({ testWaiting: { looks: 20, everySeconds: 31 } }),
    { is: "not-together", section: "testWaiting" },
    "ten minutes",
  ],
  [
    "one set, wrong with a shipped one that isn't in the file",
    written({ testWaiting: { looks: 21 } }),
    { is: "not-together", section: "testWaiting" },
    "ten minutes",
  ],
] as const;

describe("CONFIG-02: a file that's wrong, each of the six ways", () => {
  it.each(FAULTS)("%s", (_which, file, problem, words) => {
    // Act
    const { problems } = shownOf(file, ABSENT);

    // Assert
    expect(problems).toStrictEqual([expect.objectContaining(problem)]);
    expect(JSON.stringify(problems)).toContain(words);
  });

  it("gone, where there's a backup", () => {
    // Act, Assert
    expect(shownOf(ABSENT, written({})).problems).toStrictEqual([{ is: "gone" }]);
  });

  it("a section that isn't settings by name is a fault, and its value isn't taken", () => {
    // Act
    const { shown, inForce } = judge(SECTIONS, written({ testPages: 3 }), ABSENT);

    // Assert
    expect(shown.problems).toHaveLength(1);
    expect(inForce).toBe("nothing");
  });
});

describe("CONFIG-02: a file that's wrong twice", () => {
  it.each([
    ["in one section", { testWaiting: { looks: 0, lookz: 1 } }, ["not-known", "wrong"]],
    [
      "in two sections, and a third there isn't",
      { testWaiting: { looks: 0 }, testPages: { shown: 1 }, testPage: {} },
      ["not-known", "wrong", "wrong"],
    ],
    [
      "together in one section, and alone in another",
      { testWaiting: { looks: 21 }, testPages: { shown: 1 } },
      ["not-together", "wrong"],
    ],
  ])("says both: %s", (_where, file, found) => {
    // Act, Assert
    expect(
      shownOf(written(file), ABSENT)
        .problems.map(({ is }) => is)
        .toSorted(),
    ).toStrictEqual(found);
  });
});
