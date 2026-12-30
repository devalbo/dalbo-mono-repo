import { describe, expect, it } from "vitest";
import {
  agentSchema,
  atSchema,
  canMove,
  holdsState,
  isSmelly,
  noteSchema,
  planPathSchema,
  repoSchema,
  SLICE_MOVES,
  SLICE_STATES,
} from "#src/sliceSchema.ts";
import {
  blobSchema,
  branchNameSchema,
  commitSchema,
  sliceIdSchema,
  sliceNameSchema,
} from "#src/kinds/brands.ts";

describe("slice id shapes", () => {
  it("accepts levels alternating a letter and a number, a letter first, and nothing else", () => {
    // Arrange
    const accepted = [
      "slice-273",
      "slice-273c",
      "slice-273c2",
      "slice-273c2a",
      "slice-273c2a1",
      "slice-273c12",
      "slice-273c12b3",
      "slice-1000",
    ];
    const refused = [
      "slice-273C",
      "slice-2732x-",
      "slice-",
      "slice-273-",
      "slice-27",
      "slice-273c0",
      "slice-273c02",
      "slice-273c2ab",
      "slice-007ab",
      "slice-225cca1",
    ];

    // Act, Assert
    expect(accepted.filter((id) => !sliceIdSchema.safeParse(id).success)).toStrictEqual([]);
    expect(refused.filter((id) => sliceIdSchema.safeParse(id).success)).toStrictEqual([]);
  });
});

describe("the slice facts' fields", () => {
  it("takes repos, agents and times in their shapes only", () => {
    // Act, Assert
    expect(
      ["dalbo-mono-repo", "Dalbo Mono"].map((raw) => repoSchema.safeParse(raw).success),
    ).toStrictEqual([true, false]);
    expect(
      ["clanker-d-albo-1", "-clanker"].map((raw) => agentSchema.safeParse(raw).success),
    ).toStrictEqual([true, false]);
    expect(
      ["2026-12-05T23:10:39.894Z", "yesterday"].map((raw) => atSchema.safeParse(raw).success),
    ).toStrictEqual([true, false]);
  });

  it("refuses an empty name, plan or note", () => {
    // Act, Assert
    expect(
      [sliceNameSchema, planPathSchema, noteSchema].map((s) => s.safeParse("").success),
    ).toStrictEqual([false, false, false]);
  });
});

describe("git's names", () => {
  it("takes a commit or a blob in full, SHA-1 or SHA-256, and nothing shorter or upper case", () => {
    // Arrange
    const sha1 = "0123456789abcdef0123456789abcdef01234567";
    const sha256 = `${sha1}0123456789abcdef01234567`;

    // Act, Assert
    for (const schema of [commitSchema, blobSchema]) {
      expect([sha1, sha256].map((hash) => schema.safeParse(hash).success)).toStrictEqual([
        true,
        true,
      ]);
      expect(
        [sha1.slice(0, 7), sha1.toUpperCase(), `${sha1}0`].map(
          (hash) => schema.safeParse(hash).success,
        ),
      ).toStrictEqual([false, false, false]);
    }
  });

  it("takes a branch name as git would, cut to letters, digits and ._/-", () => {
    // Arrange
    const accepted = ["main", "slice-003-some-short-name", "feature/x.y", "v1.2_rc"];
    const refused = [
      "",
      "-main",
      "/main",
      "main/",
      "main.",
      "a..b",
      "a//b",
      "main.lock",
      "has space",
      "a:b",
      "a~1",
    ];

    // Act, Assert
    expect(accepted.filter((name) => !branchNameSchema.safeParse(name).success)).toStrictEqual([]);
    expect(refused.filter((name) => branchNameSchema.safeParse(name).success)).toStrictEqual([]);
  });
});

describe("the slice's state machine", () => {
  it("lets a slice with no state yet take any state", () => {
    // Act, Assert
    expect(SLICE_STATES.filter((to) => !canMove(null, to))).toStrictEqual([]);
  });

  it("moves only as the table says, and never out of a landed state", () => {
    // Act, Assert
    expect([
      canMove("planned", "building"),
      canMove("building", "landed-on-main"),
      canMove("building", "planned"),
      canMove("dropped", "planned"),
    ]).toStrictEqual([true, true, true, true]);
    expect([canMove("dropped", "building"), canMove("building", "building")]).toStrictEqual([
      false,
      false,
    ]);

    // Arrange
    const final: readonly (typeof SLICE_STATES)[number][] = ["landed-on-parent", "landed-on-main"];

    // Act, Assert
    expect(SLICE_STATES.filter((to) => final.some((from) => canMove(from, to)))).toStrictEqual([]);
  });
});

describe("the slice's state machine, its landings and drops", () => {
  it("smells a landing that skipped the building, and no other move", () => {
    // Act
    const smelly = SLICE_STATES.flatMap((from) =>
      SLICE_STATES.filter((to) => isSmelly(from, to)).map((to) => `${from} ${to}`),
    );

    // Assert
    expect(smelly.toSorted()).toStrictEqual([
      "backlog landed-on-main",
      "backlog landed-on-parent",
      "planned landed-on-main",
      "planned landed-on-parent",
    ]);
  });

  it("holds landed-on-parent only for a subslice", () => {
    // Act, Assert
    expect(SLICE_STATES.filter((state) => !holdsState(state, false))).toStrictEqual([
      "landed-on-parent",
    ]);
    expect(SLICE_STATES.filter((state) => !holdsState(state, true))).toStrictEqual([]);
  });

  it("can drop a slice from every state that isn't final, or dropped", () => {
    // Arrange
    const open = SLICE_STATES.filter((state) => SLICE_MOVES[state].length > 0).filter(
      (state) => state !== "dropped",
    );

    // Act, Assert
    expect(open.filter((state) => !canMove(state, "dropped"))).toStrictEqual([]);
  });
});
