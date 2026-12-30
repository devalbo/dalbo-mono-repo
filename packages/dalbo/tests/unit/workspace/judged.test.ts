import { describe, expect, it } from "vitest";
import { judge } from "#src/workspace/judge.ts";
import { ABSENT, holding, NOT_READ, SECTIONS, written } from "./given.ts";

/** CONFIG-03 (slice-043): what's in force, by the file alone, its backup never gone by, whatever it holds. */

const RIGHT = written({ testWaiting: { looks: 5 } });
const OLDER = written({ testWaiting: { looks: 4 }, testPages: { shown: false } });
/** Wrong in one section, and right in another. */
const WRONG = written({ testWaiting: { looks: 5 }, testPages: { shown: "maybe" } });
/** Of a setting this dalbo doesn't know, right in all it does. */
const NEWER = written({ testWaiting: { looks: 5, atMost: 9 } });
const NOT_JSON = holding("{");

const judged = (file: typeof RIGHT, backup: typeof RIGHT) => {
  const { shown, inForce, keep } = judge(SECTIONS, file, backup);
  const now = Object.fromEntries(shown.settings.map((one) => [one.name, one.now]));
  return {
    inForce,
    keep,
    looks: now["testWaiting.looks"],
    pages: now["testPages.shown"],
    problems: shown.problems.map(({ is }) => is),
  };
};
const textOf = (file: typeof RIGHT) => (file.is === "text" ? file.text : null);

const shipped = {
  looks: { shown: "3", from: "shipped" },
  pages: { shown: "true", from: "shipped" },
};
const fromFile = { ...shipped, looks: { shown: "5", from: "file" } };

describe("CONFIG-03: a file that's right is in force, and is kept where the backup differs", () => {
  it.each([
    ["no backup", ABSENT],
    ["an older backup", OLDER],
    [
      "a backup of the same settings, written another way",
      holding('{"testWaiting": {"looks": 5}}'),
    ],
    ["a backup that's wrong", WRONG],
    ["a backup that can't be read", NOT_READ],
  ])("%s: kept", (_which, backup) => {
    // Arrange
    const kept = { inForce: "file", keep: textOf(RIGHT), ...fromFile, problems: [] };

    // Act, Assert
    expect(judged(RIGHT, backup)).toStrictEqual(kept);
  });

  it("the backup the same: nothing to keep", () => {
    // Act, Assert
    expect(judged(RIGHT, RIGHT)).toStrictEqual({
      inForce: "file",
      keep: null,
      ...fromFile,
      problems: [],
    });
  });

  it("{} is everything as shipped, over a backup that sets some", () => {
    // Act, Assert
    expect(judged(written({}), OLDER)).toStrictEqual({
      inForce: "file",
      keep: "{}",
      ...shipped,
      problems: [],
    });
  });
});

describe("CONFIG-03: no file", () => {
  it("and no backup: everything as shipped, no fault, and nothing kept", () => {
    // Act, Assert
    expect(judged(ABSENT, ABSENT)).toStrictEqual({
      inForce: "shipped",
      keep: null,
      ...shipped,
      problems: [],
    });
  });
});

describe("CONFIG-03: a file that's wrong, or gone where there's a backup: nothing in force, and nothing kept", () => {
  it.each([
    ["wrong in one section, and no backup", WRONG, ABSENT, "wrong"],
    ["wrong in one section, and a right backup", WRONG, OLDER, "wrong"],
    ["wrong, and a backup that can't be read", WRONG, NOT_READ, "wrong"],
    ["not JSON, and no backup", NOT_JSON, ABSENT, "not-json"],
    ["not JSON, and a right backup", NOT_JSON, OLDER, "not-json"],
    ["not read, and no backup", NOT_READ, ABSENT, "not-read"],
    ["not read, and a right backup", NOT_READ, OLDER, "not-read"],
    ["gone, and a right backup", ABSENT, OLDER, "gone"],
    ["gone, and a backup that's wrong by this dalbo", ABSENT, NEWER, "gone"],
    ["gone, and a backup that isn't JSON", ABSENT, NOT_JSON, "gone"],
    ["gone, and a backup that can't be read", ABSENT, NOT_READ, "gone"],
    ["a name this dalbo doesn't know, and a right backup", NEWER, OLDER, "not-known"],
    ["a name neither knows", NEWER, NEWER, "not-known"],
  ])("%s", (_which, file, backup, problem) => {
    // Act, Assert
    expect(judged(file, backup)).toStrictEqual({
      inForce: "nothing",
      keep: null,
      looks: null,
      pages: null,
      problems: [problem],
    });
  });

  it("still lists every setting, with what's shipped, and what none comes to", () => {
    // Act
    const { settings } = judge(SECTIONS, WRONG, ABSENT).shown;

    // Assert
    expect(settings.map(({ name, shipped: was, comesTo }) => [name, was, comesTo])).toStrictEqual([
      ["testWaiting.looks", "3", null],
      ["testWaiting.everySeconds", "30", null],
      ["testPages.shown", "true", null],
      ["testKinds.known", '{"main":true,"slice":true}', null],
    ]);
  });
});
