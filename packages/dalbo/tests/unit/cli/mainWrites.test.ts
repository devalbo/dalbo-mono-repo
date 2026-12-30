import { formatMessage } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { commitSchema, type SliceState } from "dalbo-facts";
import { fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { TEMPLATE } from "#tests/helpers/sliceStarting.ts";

/** dalbo's command line, for the writes slice-002a1 changed: assign's agent, set's same state, a start's warning. */

const ADD = ["slice", "add", "--name", "promote the minimum", "--author", "devalbo"];

/** `slice set slice-001 --state <state>`, as devalbo. */
const setTo = (state: SliceState) => [
  "slice",
  "set",
  "slice-001",
  "--state",
  state,
  "--author",
  "devalbo",
];

describe("dalbo's command line: slice assign --owner", () => {
  it("assigns with --owner as with the agent given bare, and not both or neither (Design 14)", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: "devalbo" });
    await cli(fake, ...ADD);
    const owner = ["slice", "assign", "slice-001", "--owner", "clanker-d-albo-1"];

    // Act
    await cli(fake, ...owner, "--author", "devalbo");

    // Assert
    const told = await cli(fake, "slices");
    expect(told.printed[0]).toContain("  -  clanker-d-albo-1  ");

    // Arrange
    const bare = ["slice", "assign", "slice-001", "clanker-d-albo-1", "--author", "devalbo"];

    // Act, Assert
    const again = await cli(fake, ...bare);
    expect(again.printed[0]).toMatch(/ \(already there\)$/u);

    // Act
    const both = await cli(fake, ...owner, "clanker-d-albo-2", "--author", "devalbo");
    const neither = await cli(fake, "slice", "assign", "slice-001", "--author", "devalbo");

    // Assert
    expect(both).toStrictEqual({
      code: 2,
      printed: [
        "dalbo: AGENT_INVALID: the agent is given twice, as clanker-d-albo-2 and as --owner clanker-d-albo-1\n  give it once",
      ],
    });
    expect(neither).toStrictEqual({
      code: 2,
      printed: [
        "dalbo: AGENT_INVALID: no agent to assign\n  give it after the slice, or as --owner",
      ],
    });
  });
});

describe("dalbo's command line: slice set to the state it's in", () => {
  it("passes, writing nothing, exit 0", async () => {
    // Arrange
    const fake = workspace({});
    await cli(fake, ...ADD);
    await cli(fake, ...setTo("building"));

    // Act, Assert
    // The state it's in already passes, writing nothing (Design 18).
    await expect(cli(fake, ...setTo("building"))).resolves.toStrictEqual({
      code: 0,
      printed: ["dalbo: slice-001 is building already: nothing written"],
    });
  });
});

describe("dalbo's command line: slice start under an ended parent", () => {
  it("starts the part, then warns, naming the parent and its state (Design 10)", async () => {
    // Arrange
    const fake = workspace({
      files: {
        ...workspaceFiles("dalbo-mono-repo"),
        "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
      },
      code: { branches: { main: commitSchema.parse("a".repeat(40)) } },
    });
    await cli(fake, ...ADD);
    await cli(fake, ...ADD.slice(0, 4), "--parent", "slice-001", "--author", "devalbo");
    await cli(fake, "slice", "set", "slice-001", "--state", "dropped", "--author", "devalbo");
    const words = ["slice-001a", "--title", "A part", "--onto", "main", "--author", "devalbo"];

    // Act
    const started = await cli(fake, "slice", "start", ...words);

    // Assert
    expect(started.code).toBe(0);
    expect(started.printed.at(-2)).toBe(
      "dalbo: slice-001, which slice-001a is part of, is dropped\n  started all the same; if its work isn't over: pnpm dalbo slice set slice-001 --state planned --author devalbo",
    );
  });
});

describe("dalbo's command line: a plan that can't be written (Design 21)", () => {
  it("prints the plan on stdout and the refusal on stderr, so the plan can be kept", async () => {
    // Arrange
    const fake = workspace({
      files: {
        ...workspaceFiles("dalbo-mono-repo"),
        "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
      },
      code: { branches: { main: commitSchema.parse("a".repeat(40)) } },
      readOnly: ["/repo/docs/dalbo/plans"],
      sayError: (said) => shownWords(`[as stderr wants] ${formatMessage(said, { quotes: false })}`),
    });
    await cli(fake, ...ADD);

    // Act
    const started = await cli(
      fake,
      "slice",
      "start",
      "slice-001",
      "--title",
      "Kept",
      "--author",
      "devalbo",
    );

    // Assert
    expect(started.code).toBe(2);
    expect(started.printed).toHaveLength(1);
    expect(started.printed[0]).toMatch(/^# slice-001: Kept\n/u);
    expect(fake.printedError).toStrictEqual([
      expect.stringMatching(
        /^dalbo: PLAN_WRITE_FAILED: \[as stderr wants\] slice-001 is started, but its plan couldn't be written/u,
      ),
    ]);
  });
});

describe("dalbo's command line: the author from DALBO_AUTHOR (slice-002a2, Design 2)", () => {
  it("writes as DALBO_AUTHOR's agent, and suggests commands without --author, as they'll run so", async () => {
    // Arrange
    const fake = workspace({ author: "cl-vk7" });
    await cli(fake, "slice", "add", "--name", "unsigned");
    await cli(fake, "slice", "set", "slice-001", "--state", "planned");

    // Act
    const landed = await cli(fake, "slice", "set", "slice-001", "--state", "landed-on-main");

    // Assert
    expect(landed.printed.at(-1)).toBe(
      "dalbo: slice-001 moved from planned to landed-on-main without being building: allowed, and a smell\n  next time, when its work starts: pnpm dalbo slice set slice-001 --state building",
    );
    // Each write's own commandRan left out, as every count of what was written does (slice-013a, Design 15).
    const written = [...fake.rows.sqlite.values()].filter(({ fact }) => fact.type !== "commandRan");
    expect(written.map((row) => row.author)).toStrictEqual(["cl-vk7", "cl-vk7", "cl-vk7"]);
  });

  it("keeps --author in what it suggests when --author was given, over DALBO_AUTHOR", async () => {
    // Arrange
    const fake = workspace({ author: "cl-vk7" });

    // Act
    const assigned = await cli(fake, "slice", "assign", "slice-009", "x", "--author", "devalbo");

    // Assert
    expect(assigned.printed).toStrictEqual([
      'dalbo: SLICE_NOT_FOUND: no slice slice-009\n  add it before assigning it: pnpm dalbo slice add --name "<name>" --author devalbo',
    ]);
  });
});

describe("dalbo's command line: slice add --owner (slice-012c, item 160)", () => {
  it("says the slice added, then assigned, each as its own command says it", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: "devalbo" });

    // Act
    const { code, printed } = await cli(fake, ...ADD, "--owner", "clanker-d-albo-1");

    // Assert
    expect(code).toBe(0);
    expect(printed).toStrictEqual([
      expect.stringMatching(/^dalbo: slice-001 added \S{8} to sqlite and evolu$/u),
      expect.stringMatching(/^dalbo: slice-001 assigned \S{8} to sqlite and evolu$/u),
    ]);

    // Act, Assert
    const told = await cli(fake, "slices");
    expect(told.printed[0]).toContain("  -  clanker-d-albo-1  ");
  });
});
