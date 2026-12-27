import { describe, expect, it } from "vitest";
import { USAGE } from "../../../src/cli/commands.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { cli } from "../../helpers/cli.ts";
import { workspace } from "../../helpers/sliceCommands.ts";
import type { SliceState } from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";

const ADD = [
  "slice",
  "add",
  "--name",
  "promote the minimum from the archive",
  "--author",
  "devalbo",
];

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

describe("dalbo's command line", () => {
  it("prints the usage for help, exiting 0, and for nothing or an unknown command, exiting 2", async () => {
    const fake = workspace();
    expect(await cli(fake, "help")).toEqual({ code: 0, printed: [USAGE] });
    expect(await cli(fake)).toEqual({ code: 2, printed: [USAGE] });
    expect(await cli(fake, "agents")).toEqual({ code: 2, printed: [USAGE] });
  });
});

describe("dalbo's command line: validation's commands", () => {
  it("runs validation's commands, with the output the plan expects", async () => {
    const fake = workspace();
    const none = await cli(fake, "slices");
    const first = await cli(fake, ...ADD);
    const second = await cli(fake, ...ADD);
    const assign = ["slice", "assign", "slice-001", "clanker-d-albo-1", "--author", "devalbo"];
    const assigned = await cli(fake, ...assign);
    const set = ["slice", "set", "slice-001", "--state", "building", "--author", "devalbo"];
    const moved = await cli(fake, ...set);
    expect([first, second, assigned, moved].map(({ printed }) => printed[0])).toStrictEqual([
      expect.stringMatching(/^dalbo: slice-001 added [\w-]{8} to sqlite and evolu$/u),
      expect.stringMatching(/^dalbo: slice-002 added /u),
      expect.stringMatching(/^dalbo: slice-001 assigned [\w-]{8} to sqlite and evolu$/u),
      expect.stringMatching(/^dalbo: slice-001 set /u),
    ]);
    const lines = [
      "slice-001  building  clanker-d-albo-1  promote the minimum from the archive",
      "slice-002  -  -  promote the minimum from the archive",
    ].join("\n");
    const listed = await cli(fake, "slices");
    const listedAs = await cli(fake, "slices", "--author", "devalbo");
    expect([none, listed, listedAs]).toStrictEqual([
      { code: 0, printed: ["dalbo: no slices"] },
      { code: 0, printed: [lines] },
      { code: 0, printed: [lines] },
    ]);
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
    const start = ["slice", "start", "slice-001", "--author", "devalbo"];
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
    expect([givenId.code, givenId.printed.at(-1)]).toStrictEqual([2, USAGE]);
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
    expect(await cli(fake, "relay")).toEqual({
      code: 0,
      printed: [`dalbo: relay at ${wsAt("localhost:4398/")}, until stopped`],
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
