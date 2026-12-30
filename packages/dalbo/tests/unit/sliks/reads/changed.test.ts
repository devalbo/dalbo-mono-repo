import { describe, expect, it } from "vitest";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { cli } from "#tests/helpers/cli.ts";
import { changedShown } from "#src/sliks/reads/changedCli.ts";
import { changedSchema } from "#src/sliks/queries/changed.ts";
import { factOfSchema, FACTS, agentSchema } from "dalbo-facts";
import { idOf, rawRowOf } from "dalbo-facts/shared-test";
import { rowsOf, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `slices --changed` (slice-012d, Design 5; the contract's answers 2 and 26): each fact of the
 * agent's slices since its last look, a line each, oldest first.
 */

/** The same fake, its rows and files, its clock at `ms`. */
const at = (fake: Fake, ms: ReturnType<Fake["ctx"]["now"]>): Fake => ({
  ...fake,
  ctx: { ...fake.ctx, now: () => ms },
});

/** devalbo adds slice-001, gives it to cl-vk7 at 1 s, and sets it building with a note at 2 s. */
const given = async () => {
  const fake = await txWorld("sqlite", "cl-vk7");
  await cli(fake, "slice", "add", "--name", "one", "--author", "devalbo");
  await cli(at(fake, 1000), "slice", "assign", "slice-001", "cl-vk7", "--author", "devalbo");
  const set = ["slice", "set", "slice-001", "--state", "building", "--note", "go on"];
  await cli(at(fake, 2000), ...set, "--author", "devalbo");
  return at(fake, 3000);
};

const CHANGES = [
  "  slice-001: sliceAdded by devalbo at Jan 1 00:00:00 UTC",
  "  slice-001: owner set to cl-vk7 by devalbo at Jan 1 00:00:01 UTC",
  "  slice-001: state set to building by devalbo at Jan 1 00:00:02 UTC",
  "  slice-001: note: go on by devalbo at Jan 1 00:00:02 UTC",
].join("\n");

describe("slices --changed", () => {
  it("each fact of the agent's slices, oldest first, in answer 2's words", async () => {
    // Act, Assert
    const fake = await given();
    await expect(cli(fake, "slices", "--changed", "cl-vk7")).resolves.toStrictEqual({
      code: 0,
      printed: [CHANGES],
    });
  });

  it("with --self, said first; run again, no change: the look counted", async () => {
    // Arrange
    const fake = await given();

    // Act, Assert
    const told = await cli(fake, "slices", "--changed", "--self");
    expect(told.printed).toStrictEqual(["--self is cl-vk7, from DALBO_CLANKER", `\n${CHANGES}`]);
    const later = await cli(at(fake, 4000), "slices", "--changed", "cl-vk7");
    expect(later.printed).toStrictEqual(["no change to your slices"]);
  });

  it("a plain slices run is no look for it", async () => {
    // Arrange
    const fake = await given();

    // Act
    await cli(fake, "slices");

    // Act, Assert
    const told = await cli(at(fake, 4000), "slices", "--changed", "cl-vk7");
    expect(told.printed).toStrictEqual([CHANGES]);
  });

  it("another agent's slices aren't the agent's", async () => {
    // Act
    const fake = await given();
    const ran = await cli(fake, "slices", "--changed", "cl-rv1");

    // Assert
    expect(ran.printed).toStrictEqual(["no change to your slices"]);
  });
});

describe("slices --changed, every kind of row", () => {
  it("a workflow set and a merge, by their kinds' names", async () => {
    // Arrange
    const fake = await given();
    const repoId = rowsOf(fake, "sliceAdded")[0]?.["repoId"];
    const kinds: readonly Parameters<typeof rawRowOf>[0][] = [
      "sliceWorkflowSet",
      "branchMergedIntoSlice",
    ];
    for (const kind of kinds) {
      const raw = rawRowOf(kind, { sliceId: "slice-001", atTime: "1970-01-01T00:00:02.500Z" });
      const fact = factOfSchema(FACTS).parse({ ...raw, type: kind, repoId });
      fake.rows.sqlite.set(idOf(fact, "devalbo"), { fact, author: agentSchema.parse("devalbo") });
    }

    // Act
    const told = await cli(fake, "slices", "--changed", "cl-vk7");
    const printed = told.printed.join("\n");

    // Assert
    expect(printed).toContain("  slice-001: sliceWorkflowSet by devalbo at Jan 1 00:00:02 UTC");
    expect(printed).toContain(
      "  slice-001: branchMergedIntoSlice by devalbo at Jan 1 00:00:02 UTC",
    );
  });

  it("a row no one signed says so (CHG-05); a start, by its branch", () => {
    // Arrange
    const line = { slice: "slice-001", by: null, at: "1970-01-01T00:00:00.000Z" };
    const lines = changedSchema.parse([
      { ...line, change: { kind: "state", state: "planned" } },
      { ...line, by: "devalbo", change: { kind: "started", branch: "slice-001-one" } },
    ]);

    // Act, Assert
    expect(changedShown(lines)).toBe(
      "  slice-001: state set to planned by no one signed at Jan 1 00:00:00 UTC\n  slice-001: started on slice-001-one by devalbo at Jan 1 00:00:00 UTC",
    );
  });
});

describe("slices --changed refused (answer 26)", () => {
  it.each([
    ["an agent without --changed", ["slices", "cl-vk7"]],
    ["--self without --changed", ["slices", "--self"]],
    ["--changed with --state", ["slices", "--changed", "cl-vk7", "--state", "planned"]],
    ["--changed with --owner", ["slices", "--changed", "cl-vk7", "--owner", "cl-vk7"]],
  ])("%s: a usage error, exit 2", async (_name, words) => {
    // Act, Assert
    const fake = await given();
    const told = await cli(fake, ...words);
    expect(told.code).toBe(2);
  });

  it("slices alone still lists, and --state alone still filters", async () => {
    // Arrange
    const fake = await given();

    // Act, Assert
    const told = await cli(fake, "slices");
    expect(told.code).toBe(0);
    const filtered = await cli(fake, "slices", "--state", "building");
    expect(filtered.code).toBe(0);
  });

  it("--changed with a filter says why, then the usage", async () => {
    // Act
    const fake = await given();
    const ran = await cli(fake, "slices", "--changed", "cl-vk7", "--state", "planned");

    // Assert
    expect(ran.printed[0]).toBe("dalbo: `--changed` lists changes, never with a filter");
  });
});

describe("slices --changed refused for its agent (answer 26)", () => {
  it("--changed with neither: AGENT_REQUIRED, said as slices --changed", async () => {
    // Act, Assert
    const fake = await given();
    await expect(cli(fake, "slices", "--changed")).resolves.toStrictEqual({
      code: 2,
      printed: [
        "dalbo: AGENT_REQUIRED: slices --changed needs an agent: name one, or --self\n  did you mean: dalbo slices --changed --self",
      ],
    });
  });

  it("--self not the author: AGENT_NOT_YOU (answer 27)", async () => {
    // Arrange
    const fake = await given();

    // Act
    const ran = await cli(fake, "slices", "--changed", "--self", "--author", "cl-rv1");

    // Assert
    expect(ran.printed[1]).toBe(
      "dalbo: AGENT_NOT_YOU: cl-vk7 isn't who's running this: you're cl-rv1\n  did you mean: dalbo slices --changed cl-rv1",
    );
  });
});
