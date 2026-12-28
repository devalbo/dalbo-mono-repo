import { commitSchema, timestampSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import {
  type BuildName,
  buildNameSchema,
  type InUse,
  inUseSchema,
} from "#src/workspace/shipped/builtHere.contract.ts";
import {
  buildsToRemove,
  goneBack,
  nameOf,
  putInUse,
  withoutGone,
} from "#src/workspace/shipped/builds/kept.ts";

/** Which builds are kept, which is in use, and which go (slice-045d, Design 1). */

type Digit = "a" | "b" | "c" | "d" | "e";
/** A build at a commit all of one letter, begun at that hour and minute. */
const begunAt = (letter: Digit, at: "1000" | "1100" | "1101"): BuildName =>
  buildNameSchema.parse(`${letter.repeat(12)}-20261228T${at}00000Z`);
const time = (at: "09:00:00.000" | "11:00:00.000" | "11:00:00.001" | "12:00:00.000") =>
  timestampSchema.parse(`2026-12-28T${at}Z`);
const NOON = time("12:00:00.000");
const [A, B, C, D] = [
  begunAt("a", "1000"),
  begunAt("b", "1000"),
  begunAt("c", "1000"),
  begunAt("d", "1000"),
];
const NONE_LEFT: InUse["left"] = [];
const list = (builds: InUse["builds"], left: InUse["left"]): InUse =>
  inUseSchema.parse({ builds, left });

describe("a build's name", () => {
  it("is the first 12 of its commit, and when it was begun", () => {
    // Arrange
    const commit = commitSchema.parse(`4e351943c0e1${"0".repeat(28)}`);
    const builtAt = timestampSchema.parse("2026-12-27T14:05:01.123Z");

    // Act
    const name = nameOf({ commit, builtAt });

    // Assert
    expect(name).toBe("4e351943c0e1-20261227T140501123Z");
  });
});

describe("a build put in use", () => {
  it("is the only one, the first time", () => {
    // Act
    const now = putInUse(null, A, NOON);

    // Assert
    expect(now).toStrictEqual({ builds: [A], left: [] });
  });

  it("goes last, and the oldest of four comes off, with when", () => {
    // Act
    const now = putInUse(list([A, B, C], NONE_LEFT), D, NOON);

    // Assert
    expect(now).toStrictEqual({ builds: [B, C, D], left: [{ name: A, at: NOON }] });
  });

  it("takes the place of the one at its own commit, wherever that was, and nothing else comes off", () => {
    // Arrange
    const again = begunAt("a", "1100");
    const before = list([A, B, C], [{ name: D, at: time("09:00:00.000") }]);

    // Act
    const now = putInUse(before, again, NOON);

    // Assert
    expect(now).toStrictEqual({
      builds: [B, C, again],
      left: [...before.left, { name: A, at: NOON }],
    });
  });
});

describe("gone back", () => {
  it("is to the newest before the last that runs, and all after it come off", () => {
    // Act
    const now = goneBack(list([A, B, C], NONE_LEFT), new Set([A]), NOON);

    // Assert
    expect(now).toStrictEqual({
      builds: [A],
      left: [
        { name: B, at: NOON },
        { name: C, at: NOON },
      ],
    });
  });

  it("is never to the one in use, nor to one that doesn't run", () => {
    // Act
    const now = goneBack(list([A, B, C], NONE_LEFT), new Set([C]), NOON);

    // Assert
    expect(now).toBeNull();
  });
});

describe("the builds that go", () => {
  it("are those an hour from their start, on no list", () => {
    // Arrange
    const folders = [begunAt("a", "1100"), begunAt("b", "1101"), C];

    // Act
    const gone = buildsToRemove(folders, list([C], NONE_LEFT), NOON);

    // Assert
    expect(gone).toStrictEqual([begunAt("a", "1100")]);
  });

  it("are those an hour off the list, and none sooner", () => {
    // Arrange
    const left = [
      { name: A, at: time("11:00:00.000") },
      { name: B, at: time("11:00:00.001") },
    ];

    // Act
    const gone = buildsToRemove([A, B, C], list([C], left), NOON);

    // Assert
    expect(gone).toStrictEqual([A]);
  });
});

describe("the list", () => {
  it("drops those left whose folder is gone, and nothing else", () => {
    // Arrange
    const left = [
      { name: A, at: NOON },
      { name: B, at: NOON },
    ];

    // Act
    const now = withoutGone(list([C], left), [B]);

    // Assert
    expect(now).toStrictEqual({ builds: [C], left: [{ name: B, at: NOON }] });
  });
});
