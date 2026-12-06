import { describe, expect, it } from "vitest";
import { USAGE } from "../../../src/cli/sliceCli.ts";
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
      printed: ["dalbo: AUTHOR_REQUIRED: name yourself with --author: every write says who"],
    });
    expect(
      (await cli(fake, "slice", "set", "slice-999", "--state", "building", "--author", "devalbo"))
        .printed,
    ).toEqual(["dalbo: SLICE_NOT_FOUND: no slice slice-999: add it before setting it"]);
    expect(
      await cli(fake, "slice", "set", "slice-001", "--state", "completed", "--author", "devalbo"),
    ).toEqual({
      code: 2,
      printed: ["dalbo: SLICE_MOVE_INVALID: slice-001 can't move from building to completed"],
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
      printed: ["dalbo: ROOT_NOT_FOUND: no pnpm-workspace.yaml at or above /repo/packages/p"],
    });
  });
});
