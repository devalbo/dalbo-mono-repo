import { describe, expect, it } from "vitest";
import { judge } from "../../../src/workspace/judge.ts";
import { ABSENT, holding, NOT_READ, SECTIONS, written } from "./given.ts";

/** CONFIG-03 (slice-043): what's in force, by the file and its backup together, and never some of each. */

const RIGHT = written({ testWaiting: { looks: 5 } });
const OLDER = written({ testWaiting: { looks: 4 }, testPages: { shown: false } });
/** Wrong in one section, and right in another, where it differs from the backup. */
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
const fromBackup = {
  looks: { shown: "4", from: "backup" },
  pages: { shown: "false", from: "backup" },
};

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
    const kept = { inForce: "file", keep: textOf(RIGHT), ...fromFile, problems: [] };
    expect(judged(RIGHT, backup)).toEqual(kept);
  });

  it("the backup the same: nothing to keep", () => {
    expect(judged(RIGHT, RIGHT)).toEqual({
      inForce: "file",
      keep: null,
      ...fromFile,
      problems: [],
    });
  });

  it("{} is everything as shipped, over a backup that sets some", () => {
    expect(judged(written({}), OLDER)).toEqual({
      inForce: "file",
      keep: "{}",
      ...shipped,
      problems: [],
    });
  });
});

describe("CONFIG-03: no file", () => {
  it("and no backup: everything as shipped, no fault, and nothing kept", () => {
    expect(judged(ABSENT, ABSENT)).toEqual({
      inForce: "shipped",
      keep: null,
      ...shipped,
      problems: [],
    });
  });
});

describe("CONFIG-03: a file that's wrong or gone, and a right backup: the backup, whole", () => {
  it.each([
    ["wrong in one section, the other's settings the backup's too", WRONG, "wrong"],
    ["not JSON", NOT_JSON, "not-json"],
    ["not read", NOT_READ, "not-read"],
    ["gone", ABSENT, "gone"],
    ["of a name this dalbo doesn't know", NEWER, "not-known"],
  ])("%s", (_which, file, problem) => {
    expect(judged(file, OLDER)).toEqual({
      inForce: "backup",
      keep: null,
      ...fromBackup,
      problems: [problem],
    });
  });

  it("a setting the backup hasn't is as shipped", () => {
    expect(judged(ABSENT, written({ testPages: { shown: false } }))).toMatchObject({
      inForce: "backup",
      looks: shipped.looks,
      pages: fromBackup.pages,
    });
  });
});

describe("CONFIG-03: a file that's wrong or gone, and no backup that can be used: nothing", () => {
  it.each([
    ["wrong, and no backup", WRONG, ABSENT, "wrong"],
    ["not read, and no backup", NOT_READ, ABSENT, "not-read"],
    ["wrong, and a backup that's wrong", NOT_JSON, WRONG, "not-json"],
    ["gone, and a backup that's wrong by this dalbo", ABSENT, NEWER, "gone"],
    ["gone, and a backup that isn't JSON", ABSENT, NOT_JSON, "gone"],
    ["gone, and a backup that can't be read", ABSENT, NOT_READ, "gone"],
    ["wrong, and a backup that can't be read", WRONG, NOT_READ, "wrong"],
    ["a name neither knows", NEWER, NEWER, "not-known"],
  ])("%s", (_which, file, backup, problem) => {
    expect(judged(file, backup)).toEqual({
      inForce: "nothing",
      keep: null,
      looks: null,
      pages: null,
      problems: [problem],
    });
  });

  it("still lists every setting, with what's shipped, and what none comes to", () => {
    const { settings } = judge(SECTIONS, WRONG, ABSENT).shown;
    expect(settings.map(({ name, shipped: was, comesTo }) => [name, was, comesTo])).toEqual([
      ["testWaiting.looks", "3", null],
      ["testWaiting.everySeconds", "30", null],
      ["testPages.shown", "true", null],
      ["testKinds.known", '{"main":true,"slice":true}', null],
    ]);
  });
});
