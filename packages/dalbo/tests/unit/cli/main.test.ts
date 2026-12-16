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
  "--author",
  "devalbo",
] as const;

/** `slice set slice-001 --state <state>`, as devalbo. */
const setTo = (state: string) => [
  "slice",
  "set",
  "slice-001",
  "--state",
  state,
  "--author",
  "devalbo",
];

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
      "slice-001  building  clanker-d-albo-1  promote the minimum from the archive",
      "slice-002  -  -  promote the minimum from the archive",
    ].join("\n");
    expect(await cli(fake, "slices")).toEqual({ code: 0, printed: [lines] });
    expect(await cli(fake, "slices", "--author", "devalbo")).toEqual({ code: 0, printed: [lines] });
    const unnamed = workspace({ author: undefined });
    expect(await cli(unnamed, "slice", "set", "slice-001", "--state", "building")).toEqual({
      code: 2,
      printed: [
        "dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one\n  set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>",
      ],
    });
    expect(
      (await cli(fake, "slice", "set", "slice-999", "--state", "building", "--author", "devalbo"))
        .printed,
    ).toEqual(["dalbo: SLICE_NOT_FOUND: no slice slice-999\n  add it before setting it"]);
    expect(await cli(fake, ...setTo("landed-on-parent"))).toEqual({
      code: 2,
      printed: [
        "dalbo: SLICE_MOVE_INVALID: slice-001 has no parent to land on\n  a slice at the top lands on main",
      ],
    });
  });
});

describe("dalbo's command line: slice add --plan, taken out (slice-003a2a)", () => {
  it("refuses it, saying what to do, and isn't in the usage", async () => {
    const fake = workspace();
    const withPlan = [...ADD, "--plan", "docs/dalbo/plans/x.md"];
    expect(await cli(fake, ...withPlan)).toEqual({
      code: 2,
      printed: [
        "dalbo: VALUE_INVALID: --plan is taken out: a slice's plan, docs/dalbo/plans/x.md, is recorded by its start\n  add it without --plan, then start it: pnpm dalbo slice start <slice> --plan-from docs/dalbo/plans/x.md",
      ],
    });
    expect(fake.rows.sqlite.size).toBe(0);
    expect(USAGE).not.toContain("--plan <path>");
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
    expect((await cli(fake, ...assign)).printed[0]).toMatch(/ \(already there\)$/u);
  });
});

describe("dalbo's command line: slice start's plan, one of the two (START-25)", () => {
  it("refuses slice start with both a plan's file and a title, or neither, in Optique's words, then the usage (START-25)", async () => {
    const fake = workspace();
    await cli(fake, "slice", "add", "--name", "first", "--author", "devalbo");
    const start = ["slice", "start", "slice-001", "--author", "devalbo"] as const;
    expect(await cli(fake, ...start, "--plan-from", "plan.md", "--title", "Validate")).toEqual({
      code: 2,
      printed: [
        'dalbo: "--plan-from" "plan.md" and "--title" "Validate" cannot be used together.',
        USAGE,
      ],
    });
    expect(await cli(fake, ...start)).toEqual({
      code: 2,
      printed: ["dalbo: No matching option found.", USAGE],
    });
    expect(fake.startsAsked).toEqual([]);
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
    // A slice with no purpose given no name: dalbo's refusal, `--name` optional (slice-003a2a).
    expect(noName).toEqual({
      code: 2,
      printed: [
        "dalbo: VALUE_INVALID: no name for the slice\n  give --name; only a purpose subslice, added with --purpose, is named from its parent",
      ],
    });
    const badAuthor = await cli(fake, "slice", "add", "--name", "x", "--author", "Not An Agent");
    expect(badAuthor.code).toBe(2);
    expect(badAuthor.printed[0]).toMatch(/^dalbo: .*Not An Agent.*an agent is lowercase letters/su);
    expect((await cli(fake, "slices", "--state", "done")).code).toBe(2);
  });

  it("serves the relay until stopped, on the port asked, and refuses one that isn't", async () => {
    const fake = workspace();
    const served = await cli(fake, "relay");
    expect([served.code, served.printed.length]).toEqual([0, 1]);
    expect(served.printed.join("")).toMatch(/relay at w[s]:\/\/localhost:4398\/, until stopped$/u);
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
      expect.stringMatching(
        /^dalbo: slice-001 sliceStartedOnBranch [\w-]{8} to sqlite and evolu$/u,
      ),
      expect.stringMatching(/^dalbo: slice-001 sliceStateSet [\w-]{8} to sqlite and evolu$/u),
      "dalbo: slice-001 starts on slice-001-start-it, from main, with docs/dalbo/plans/slice-001-start-it.md",
    ]);
    expect(fake.startsAsked.map((each) => each.branch)).toEqual(["slice-001-start-it"]);
    const again = await cli(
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
    // --store is gone: DALBO_STORE picks the store, for tests (slice-002a2, Design 1).
    expect((await cli(fake, "slices", "--store", "evolu")).code).toBe(2);
    // A read has an author too: with neither, slices is refused (Design 2).
    expect((await cli(workspace({ author: undefined }), "slices")).printed).toEqual([
      "dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one\n  set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>",
    ]);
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
