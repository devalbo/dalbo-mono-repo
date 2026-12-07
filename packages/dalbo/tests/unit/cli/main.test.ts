import { describe, expect, it } from "vitest";
import { USAGE } from "../../../src/cli/sliceCli.ts";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { commitSchema } from "../../../src/facts/sliceSchema.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { cli } from "../../helpers/cli.ts";
import { workspace } from "../../helpers/sliceCommands.ts";

const ADD = [
  "slice",
  "add",
  "--name",
  "promote the minimum from the archive",
  "--plan",
  "docs/dalbo/plans/slice-001-promote-minimum.md",
  "--author",
  "devalbo",
] as const;

describe("dalbo's command line", () => {
  it("prints the usage for help, exiting 0, and for nothing or an unknown command, exiting 2", async () => {
    const fake = workspace();
    expect(await cli(fake, "help")).toEqual({ code: 0, printed: [USAGE] });
    expect(await cli(fake)).toEqual({ code: 2, printed: [USAGE] });
    expect(await cli(fake, "agents")).toEqual({ code: 2, printed: [USAGE] });
  });

  it("runs validation's commands, with the output the plan expects", async () => {
    const fake = workspace();
    expect(await cli(fake, "slices")).toEqual({ code: 0, printed: ["dalbo: no slices"] });
    const first = await cli(fake, ...ADD);
    expect(first.printed[0]).toMatch(/^dalbo: slice-001 added [\w-]{8} to sqlite and evolu$/u);
    expect((await cli(fake, ...ADD)).printed[0]).toMatch(/^dalbo: slice-002 added /u);
    const assign = ["slice", "assign", "slice-001", "clanker-d-albo-1", "--author", "devalbo"];
    expect((await cli(fake, ...assign)).printed[0]).toMatch(
      /^dalbo: slice-001 assigned [\w-]{8} to sqlite and evolu$/u,
    );
    const set = ["slice", "set", "slice-001", "--state", "building", "--author", "devalbo"];
    expect((await cli(fake, ...set)).printed[0]).toMatch(/^dalbo: slice-001 set /u);
    const lines = [
      "slice-001  building  clanker-d-albo-1  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md",
      "slice-002  -  -  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md",
    ].join("\n");
    expect(await cli(fake, "slices")).toEqual({ code: 0, printed: [lines] });
    expect(await cli(fake, "slices", "--store", "evolu", "--author", "devalbo")).toEqual({
      code: 0,
      printed: [lines],
    });
    expect(await cli(fake, "slice", "set", "slice-001", "--state", "building")).toEqual({
      code: 2,
      printed: ["dalbo: AUTHOR_REQUIRED: every write says who\n  name yourself with --author"],
    });
    expect(
      (await cli(fake, "slice", "set", "slice-999", "--state", "building", "--author", "devalbo"))
        .printed,
    ).toEqual(["dalbo: SLICE_NOT_FOUND: no slice slice-999\n  add it before setting it"]);
    const setTo = (state: string) => [
      "slice",
      "set",
      "slice-001",
      "--state",
      state,
      "--author",
      "devalbo",
    ];
    expect(await cli(fake, ...setTo("landed-on-parent"))).toEqual({
      code: 2,
      printed: [
        "dalbo: SLICE_MOVE_INVALID: slice-001 has no parent to land on\n  a slice at the top lands on main",
      ],
    });
    // The state it's in already passes, writing nothing (Design 18).
    expect(await cli(fake, ...setTo("building"))).toEqual({
      code: 0,
      printed: ["dalbo: slice-001 is building already: nothing written"],
    });
  });
});

describe("dalbo's command line: what slices shows", () => {
  it("shows a child indented, its parent, its note, and the filters", async () => {
    const fake = workspace();
    await cli(fake, ...ADD);
    await cli(
      fake,
      "slice",
      "add",
      "--name",
      "a part",
      "--parent",
      "slice-001",
      "--author",
      "devalbo",
    );
    await cli(
      fake,
      "slice",
      "set",
      "slice-001a",
      "--owner",
      "devalbo",
      "--note",
      "halfway",
      "--author",
      "devalbo",
    );
    expect((await cli(fake, "slices", "--owner", "devalbo")).printed).toEqual([
      "  slice-001a  -  devalbo  a part  part of slice-001  note: halfway",
    ]);
    expect((await cli(fake, "slices", "--state", "building")).printed).toEqual([
      "dalbo: no slices",
    ]);
  });

  it("says when a store had the fact already", async () => {
    // One clock reading, so the same assignment again is the same fact.
    const fake = fakeContext({ files: workspaceFiles() });
    await cli(fake, ...ADD);
    const assign = ["slice", "assign", "slice-001", "clanker-d-albo-1", "--author", "devalbo"];
    await cli(fake, ...assign);
    expect((await cli(fake, ...assign)).printed[0]).toMatch(/ \(already in both\)$/u);
  });
});

describe("dalbo's command line: slice assign --owner", () => {
  it("assigns with --owner as with the agent given bare, and not both or neither (Design 14)", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    await cli(fake, ...ADD);
    const owner = ["slice", "assign", "slice-001", "--owner", "clanker-d-albo-1"];
    await cli(fake, ...owner, "--author", "devalbo");
    expect((await cli(fake, "slices")).printed[0]).toContain("  -  clanker-d-albo-1  ");
    const bare = ["slice", "assign", "slice-001", "clanker-d-albo-1", "--author", "devalbo"];
    expect((await cli(fake, ...bare)).printed[0]).toMatch(/ \(already in both\)$/u);
    const both = await cli(fake, ...owner, "clanker-d-albo-2", "--author", "devalbo");
    const neither = await cli(fake, "slice", "assign", "slice-001", "--author", "devalbo");
    expect(both).toEqual({
      code: 2,
      printed: [
        "dalbo: AGENT_INVALID: the agent is given twice, as clanker-d-albo-2 and as --owner clanker-d-albo-1\n  give it once",
      ],
    });
    expect(neither).toEqual({
      code: 2,
      printed: [
        "dalbo: AGENT_INVALID: no agent to assign\n  give it after the slice, or as --owner",
      ],
    });
  });
});

describe("dalbo's command line: refusals", () => {
  it("refuses words it can't read, saying why, then the usage", async () => {
    const fake = workspace();
    const noName = await cli(fake, "slice", "add", "--author", "devalbo");
    const givenId = await cli(
      fake,
      "slice",
      "add",
      "slice-001",
      "--name",
      "x",
      "--author",
      "devalbo",
    );
    expect(givenId.code).toBe(2);
    expect(givenId.printed.at(-1)).toBe(USAGE);
    expect(noName.code).toBe(2);
    expect(noName.printed.at(-1)).toBe(USAGE);
    const badAuthor = await cli(fake, "slice", "add", "--name", "x", "--author", "Not An Agent");
    expect(badAuthor.code).toBe(2);
    expect(badAuthor.printed[0]).toMatch(/^dalbo: .*Not An Agent.*an agent is lowercase letters/su);
    expect((await cli(fake, "slices", "--state", "done")).code).toBe(2);
  });

  it("serves the relay until stopped, on the port asked, and refuses one that isn't", async () => {
    const fake = workspace();
    expect(await cli(fake, "relay")).toEqual({
      code: 0,
      printed: ["dalbo: relay at ws://localhost:4398/, until stopped"],
    });
    expect((await cli(fake, "relay", "--port", "5000")).code).toBe(0);
    expect((await cli(fake, "relay", "--port", "0")).code).toBe(2);
    expect(await cli(fakeContext(), "relay")).toEqual({
      code: 2,
      printed: [
        "dalbo: ROOT_NOT_FOUND: no pnpm-workspace.yaml at or above /repo/packages/p\n  run dalbo in the repo",
      ],
    });
  });
});

const TEMPLATE = readFileSync(
  join(import.meta.dirname, "../../../../../docs/dalbo/plans/TEMPLATE.md"),
  "utf8",
);

/** A workspace with the template, a plan at /repo/plans/new.md, `main`, and slice-001 started. */
const startedOne = async () => {
  const fake = workspace({
    files: {
      ...workspaceFiles(),
      "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
      "/repo/plans/new.md": TEMPLATE.replace("<title>", "Start it here"),
    },
    code: { branches: { main: commitSchema.parse("a".repeat(40)) } },
  });
  await cli(fake, ...ADD);
  const started = await cli(
    fake,
    "slice",
    "start",
    "slice-001",
    "--plan-from",
    "/repo/plans/new.md",
    "--short",
    "start-it",
    "--author",
    "devalbo",
  );
  return { fake, started };
};

describe("dalbo's command line: slice start", () => {
  it("starts a slice, and says what it wrote and where", async () => {
    const { fake, started } = await startedOne();
    expect(started.code).toBe(0);
    expect(started.printed).toEqual([
      expect.stringMatching(/^dalbo: slice-001 sliceStarted [\w-]{8} to sqlite and evolu$/u),
      expect.stringMatching(/^dalbo: slice-001 sliceUpdate [\w-]{8} to sqlite and evolu$/u),
      "dalbo: slice-001 starts on slice-001-start-it, from main, with docs/dalbo/plans/slice-001-start-it.md",
    ]);
    expect(fake.startsAsked.map((each) => each.branch)).toEqual(["slice-001-start-it"]);
    const again = await cli(
      fake,
      "slice",
      "start",
      "slice-001",
      "--plan-from",
      "x.md",
      "--author",
      "devalbo",
    );
    expect(again.printed[0]).toMatch(/^dalbo: SLICE_STARTED: slice-001 started already/u);
  });

  it("is followed by slices saying the branch isn't made, and asking for the commands again", async () => {
    const { fake } = await startedOne();
    expect((await cli(fake, "slices")).printed).toEqual([
      "slice-001  planned  -  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-start-it.md\n  started, but branch slice-001-start-it isn't made\n    run the git commands below",
    ]);
    expect(fake.startsAsked.map((each) => each.branch)).toEqual([
      "slice-001-start-it",
      "slice-001-start-it",
    ]);
    expect((await cli(fake, "slices", "--store", "evolu")).code).toBe(2);
  });
});

describe("dalbo's command line: slice start --title", () => {
  it("drafts the plan from the template, with no --plan-from", async () => {
    const fake = workspace({
      files: { ...workspaceFiles(), "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE },
      code: { branches: { main: commitSchema.parse("a".repeat(40)) } },
    });
    await cli(fake, ...ADD);
    const started = await cli(
      fake,
      "slice",
      "start",
      "slice-001",
      "--title",
      "Drafted for me",
      "--author",
      "devalbo",
    );
    expect(started.code).toBe(0);
    expect(started.printed.at(-1)).toBe(
      "dalbo: slice-001 starts on slice-001-drafted-for-me, from main, with docs/dalbo/plans/slice-001-drafted-for-me.md",
    );
  });
});

describe("dalbo's command line: slice start under an ended parent", () => {
  it("starts the part, then warns, naming the parent and its state (Design 10)", async () => {
    const fake = workspace({
      files: { ...workspaceFiles(), "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE },
      code: { branches: { main: commitSchema.parse("a".repeat(40)) } },
    });
    await cli(fake, ...ADD);
    await cli(fake, ...ADD.slice(0, 4), "--parent", "slice-001", "--author", "devalbo");
    await cli(fake, "slice", "set", "slice-001", "--state", "dropped", "--author", "devalbo");
    const words = ["slice-001a", "--title", "A part", "--onto", "main", "--author", "devalbo"];
    const started = await cli(fake, "slice", "start", ...words);
    expect(started.code).toBe(0);
    expect(started.printed.at(-1)).toBe(
      "dalbo: slice-001, which slice-001a is part of, is dropped\n  started all the same; if its work isn't over: pnpm dalbo slice set slice-001 --state planned --author devalbo",
    );
  });
});
