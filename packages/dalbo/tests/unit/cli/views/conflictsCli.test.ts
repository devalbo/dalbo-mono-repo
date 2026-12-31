import {
  agentSchema,
  commitSchema,
  factIdSchema,
  type SliceId,
  sliceIdSchema,
  type Timestamp,
  timestampSchema,
} from "dalbo-facts";
import { sliceStartedOnBranchFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import type { SliceFacts } from "#src/commands/sliceView.ts";
import { slicesToTry } from "#src/pages/views/conflictsCli.ts";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { factsOf } from "./asked.ts";
import type { ContextMerges } from "#src/commits/conflicts.contract.ts";

type TriedMerges = ContextMerges["merges"];

/** `dalbo view conflicts` (slice-048): which slices it tries, what it refuses, and what it prints. */

const FIRST = sliceIdSchema.parse("slice-001");
const THIRD = sliceIdSchema.parse("slice-003");
const FOURTH = sliceIdSchema.parse("slice-004");
const FIFTH = sliceIdSchema.parse("slice-005");
const started = (sliceId: SliceId, atTime: Timestamp) => ({
  ...sliceStartedOnBranchFact({ sliceId, atTime, sliceBranchName: `${sliceId}-its-own` }),
  id: factIdSchema.parse(sliceId.padEnd(22, "B")),
  author: agentSchema.parse("devalbo"),
});
const FACTS: SliceFacts = {
  ...factsOf(
    { slice: "slice-001", state: "building" },
    { slice: "slice-002", state: "building" },
    { slice: "slice-003", state: "building" },
    { slice: "slice-004", state: "planned" },
    { slice: "slice-005", state: "landed-on-main" },
  ),
  sliceStartedOnBranch: [
    started(FIRST, timestampSchema.parse("2026-12-24T12:00:00.000Z")),
    started(THIRD, timestampSchema.parse("2026-12-23T12:00:00.000Z")),
    started(FIFTH, timestampSchema.parse("2026-12-22T12:00:00.000Z")),
  ],
};

describe("which slices are tried", () => {
  it("is every one that's building, the first started first, one with no start kept last", () => {
    // Arrange
    const none: readonly SliceId[] = [];

    // Act
    const asked = slicesToTry(FACTS, none);

    // Assert
    expect(asked).toStrictEqual({
      success: true,
      data: [
        { slice: "slice-003", branch: "slice-003-its-own" },
        { slice: "slice-001", branch: "slice-001-its-own" },
        { slice: "slice-002", branch: null },
      ],
    });
  });

  it("is those typed and no others, as typed, each once, whatever state they're in", () => {
    // Arrange
    const slices = [FIFTH, FIRST, FIFTH, FOURTH];

    // Act
    const asked = slicesToTry(FACTS, slices);

    // Assert
    expect(asked).toStrictEqual({
      success: true,
      data: [
        { slice: "slice-005", branch: "slice-005-its-own" },
        { slice: "slice-001", branch: "slice-001-its-own" },
        { slice: "slice-004", branch: null },
      ],
    });
  });
});

const HEAD = commitSchema.parse("a".repeat(40));
const merges: TriedMerges = {
  headOf: () => Promise.resolve(HEAD),
  between: () => Promise.resolve([]),
};
/** A repo with slice-001 in it, building, its start never kept. */
const building = async () => {
  const fake = workspace({});
  await cli(fake, "slice", "add", "--name", "first");
  await cli(fake, "slice", "set", "slice-001", "--state", "building");
  return { ...fake, ctx: { ...fake.ctx, merges } };
};

describe("dalbo view conflicts", () => {
  it("prints what it found, and ends 0", async () => {
    // Arrange
    const fake = await building();

    // Act
    const { code, printed } = await cli(fake, "view", "conflicts");

    // Assert
    expect(code).toBe(0);
    expect(printed.join("\n")).toContain(
      "slice-001  -         not tried: dalbo has no start of it, so no branch",
    );
  });

  it("refuses a slice dalbo doesn't have, and asks git nothing", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    const ran = await cli(fake, "view", "conflicts", "slice-009");

    // Assert
    expect(ran).toStrictEqual({
      code: 2,
      printed: [
        "dalbo: SLICE_NOT_FOUND: no slice slice-009\n  pnpm dalbo slices lists those there are",
      ],
    });
  });
});
