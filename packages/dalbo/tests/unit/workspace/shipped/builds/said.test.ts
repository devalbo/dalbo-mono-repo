import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { type Build, buildSchema } from "#src/workspace/shipped/build.contract.ts";
import { type CameOf, TRIED, type Tried } from "#src/workspace/shipped/builtHere.contract.ts";
import { landedEnough, trialJudged } from "#src/workspace/shipped/builds/judged.ts";
import { saidOf } from "#src/workspace/shipped/builds/said.ts";

/** Whether a build runs, and what's said of one that's used or isn't (slice-045d, Designs 2, 3 and 7). */

const BUILD: Build = buildSchema.parse({
  builtAt: "2026-12-28T10:00:00.000Z",
  commit: "a".repeat(40),
  from: "landed",
  content: "b".repeat(64),
  files: 70,
});
const NAMES = shownWords(`from ${BUILD.commit}, content ${BUILD.content}`);
const NONE = shownWords("");
const triedWith = (word: Tried["args"][number]): readonly Tried[] =>
  TRIED.filter(({ args }) => args.includes(word));
const [VERSION, SLICES] = [triedWith("--version"), triedWith("slices")];

type Why = Extract<CameOf, { readonly is: "not-used" }>["why"];
const notUsed = (why: Why): CameOf => ({ is: "not-used", why, now: "the one in use" });

describe("a build that's tried", () => {
  it.each(TRIED)("runs where $bin $args ends as it has to, naming the build", (tried) => {
    // Act
    const wrong = trialJudged(tried, { ended: tried.ends, stdout: NAMES, stderr: NONE }, BUILD);

    // Assert
    expect(wrong).toBeNull();
  });

  it.each([1, null])("doesn't where one ends %s, and what it printed is kept", (ended) => {
    // Arrange
    const printed = { stdout: shownWords("out\n"), stderr: shownWords("err\n") };

    // Act
    const wrong = SLICES.map((tried) => trialJudged(tried, { ended, ...printed }, BUILD));

    // Assert
    expect(wrong).toStrictEqual(
      SLICES.map((tried) => ({ because: "didnt-run", tried, ended, said: "out\nerr" })),
    );
  });

  it.each([
    ["another commit", BUILD, shownWords(`content ${BUILD.content}`)],
    ["another content", BUILD, shownWords(`from ${BUILD.commit}`)],
    ["one that can't say which it is", null, NAMES],
  ])("doesn't where it names %s", (_what, build, stdout) => {
    // Act
    const wrong = VERSION.map((tried) =>
      trialJudged(tried, { ended: tried.ends, stdout, stderr: NONE }, build),
    );

    // Assert
    expect(wrong).toMatchObject([{ because: "didnt-run", said: stdout }]);
  });
});

describe("what may be put in use", () => {
  it("is only what landed in the main checkout, and any build in a worktree", () => {
    // Act
    const each = [
      landedEnough("main checkout", "landed"),
      landedEnough("main checkout", "uncommitted"),
      landedEnough("worktree", "not-on-main"),
    ];

    // Assert
    expect(each).toStrictEqual([null, { because: "not-landed", from: "uncommitted" }, null]);
  });
});

describe("what's said of a build", () => {
  it("is which it is and where, once it's in use", () => {
    // Act
    const said = saidOf({ is: "used", build: BUILD, folder: filePathSchema.parse("/dist/one") });

    // Assert
    expect(said).toStrictEqual([
      `dalbo, built 2026-12-28T10:00:00.000Z from ${BUILD.commit}, which landed on main; content ${BUILD.content}, 70 files`,
      "in use: /dist/one",
    ]);
  });

  it.each<readonly [Why, Extract<CameOf, { readonly is: "used" }>["folder"] | RegExp]>([
    [{ because: "not-landed", from: "not-on-main" }, /its commit isn't on main, and the main/u],
    [{ because: "not-landed", from: "uncommitted" }, /there are changes that weren't committed/u],
    [{ because: "not-landed", from: "archived" }, /it's from an archive, which can't say/u],
    [
      { because: "library-not-named", libraries: [shownWords("one"), shownWords("two")] },
      /package\.json doesn't name: one; two$/u,
    ],
    [
      { because: "library-differs", libraries: [shownWords("one: 1 and 2")] },
      /another version than they're tested with: one: 1 and 2$/u,
    ],
    [
      { because: "own-libraries-not-put-in", said: shownWords("gone\nfrom the store") },
      /couldn't be put in\n {2}gone\n {2}from the store$/u,
    ],
    [{ because: "none-before" }, /there's none before the one in use/u],
    [{ because: "none-before-runs" }, /none of those before the one in use runs/u],
  ])("is why it isn't used, and that nothing's changed: %o", (why, words) => {
    // Act
    const said = saidOf(notUsed(why));

    // Assert
    expect(said).toStrictEqual([
      expect.stringMatching(words),
      "  nothing's changed: the one in use goes on",
    ]);
  });
});

describe("what's said of one that doesn't run", () => {
  it.each([
    [1, /it doesn't run: dalbo slices ended 1, and 0 is right$/u],
    [null, /dalbo slices ended by a signal, and 0 is right$/u],
    [0, /dalbo slices didn't name this build, and 0 is right$/u],
  ])("is what was tried, and how it ended: %s", (ended, words) => {
    // Act
    const said = SLICES.flatMap((tried) =>
      saidOf(notUsed({ because: "didnt-run", tried, ended, said: NONE })),
    );

    // Assert
    expect(said[0]).toMatch(words);
  });

  it("has what was given on stdin, and that the source is run where there was never a build", () => {
    // Arrange
    const given = TRIED.filter(({ stdin }) => stdin !== null);

    // Act
    const said = given.flatMap((tried) =>
      saidOf({
        is: "not-used",
        why: { because: "didnt-run", tried, ended: 1, said: NONE },
        now: "the source",
      }),
    );

    // Assert
    expect(said).toStrictEqual([
      "dalbo: not used: it doesn't run: pollHook < {} ended 1, and 0 is right",
      "  no build is in use here yet: whoever it's switched on for runs the source",
    ]);
  });
});
