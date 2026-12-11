import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dalbo, freshWorkspace, relayForTests } from "../helpers/realDalbo.ts";

/**
 * The real binary, `node bin/dalbo.ts`, as a child process: what the unit tests' fakes can't show,
 * how it exits, what reaches stdout and stderr, and what lands in the stores. Each run is in a
 * workspace of its own, with `TEST_DALBO_STORE_DIR` naming its store folder, so dalbo never asks
 * git for anything. The test serves a relay, so Evolu syncs rather than waiting for one.
 */

/** Each test spawns dalbo (Node and its imports) several times, each opening both stores. */
const SPAWNS_MS = 60_000;

/** The test's relay, for every command that opens Evolu. */
const viaRelay = relayForTests();

const ADD = [
  "slice",
  "add",
  "--name",
  "promote the minimum from the archive",
  "--plan",
  "docs/dalbo/plans/slice-001-promote-minimum.md",
  "--author",
  "devalbo",
];

const SLICES = [
  "slice-001  building  clanker-d-albo-1  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md",
  "slice-002  -  -  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md",
  "",
].join("\n");

describe("bin/dalbo.ts", { timeout: SPAWNS_MS }, () => {
  it("prints its usage for help and exits 0; exits 2 for a command it doesn't know", async () => {
    const workspace = await freshWorkspace();
    const help = await dalbo(workspace, ["help"]);
    expect(help).toMatchObject({ code: 0, stderr: "" });
    expect(help.stdout).toMatch(/^usage:\n {2}dalbo slice add/u);
    const unknown = await dalbo(workspace, ["agents"]);
    expect(unknown).toMatchObject({ code: 2, stderr: "" });
    expect(unknown.stdout).toMatch(/^usage:/u);
  });
});

describe("bin/dalbo.ts: validation's commands", { timeout: SPAWNS_MS }, () => {
  it("runs validation's commands, writing both stores and reading each", async () => {
    const workspace = await freshWorkspace();
    expect(await dalbo(workspace, ["slices"])).toEqual({
      code: 0,
      stdout: "dalbo: no slices\n",
      stderr: "",
    });
    const added = await dalbo(workspace, [...ADD, ...viaRelay()]);
    expect(added).toMatchObject({ code: 0, stderr: "" });
    expect(added.stdout).toMatch(/^dalbo: slice-001 added [\w-]{8} to sqlite and evolu\n$/u);
    expect((await dalbo(workspace, [...ADD, ...viaRelay()])).stdout).toMatch(/^dalbo: slice-002 /u);
    const assign = ["slice", "assign", "slice-001", "clanker-d-albo-1", "--author", "devalbo"];
    expect((await dalbo(workspace, [...assign, ...viaRelay()])).code).toBe(0);
    const set = ["slice", "set", "slice-001", "--state", "building", "--author", "devalbo"];
    expect((await dalbo(workspace, [...set, ...viaRelay()])).code).toBe(0);
    expect(await dalbo(workspace, ["slices"])).toEqual({ code: 0, stdout: SLICES, stderr: "" });
    const fromEvolu = ["slices", "--store", "evolu", "--author", "devalbo", ...viaRelay()];
    expect(await dalbo(workspace, fromEvolu)).toEqual({ code: 0, stdout: SLICES, stderr: "" });
    expect((await readdir(join(workspace, "store"))).toSorted()).toEqual([
      "dalbo-db-evolu",
      "dalbo-db.sqlite",
    ]);
  });
});

describe("bin/dalbo.ts: its own timings", { timeout: SPAWNS_MS }, () => {
  it("prints them on stderr after the output, with DALBO_TIMINGS, the output unchanged", async () => {
    const workspace = await freshWorkspace();
    const added = await dalbo(workspace, [...ADD, ...viaRelay()], { DALBO_TIMINGS: "1" });
    expect(added.code).toBe(0);
    expect(added.stdout).toMatch(/^dalbo: slice-001 added [\w-]{8} to sqlite and evolu\n$/u);
    expect(added.stderr).toMatch(/^dalbo: timings, in ms, [\d.]+ in all:\n/u);
    for (const part of ["sqlite open", "sqlite write", "evolu open", "evolu write"]) {
      expect(added.stderr).toMatch(new RegExp(`\n  ${part}(?: ×\\d+)?  [\\d.]+\n`, "u"));
    }
  });
});

describe("bin/dalbo.ts: refusals", { timeout: SPAWNS_MS }, () => {
  it("refuses what validation expects it to, on stdout, with exit code 2", async () => {
    const workspace = await freshWorkspace();
    await dalbo(workspace, [...ADD, ...viaRelay()]);
    await dalbo(workspace, [
      "slice",
      "set",
      "slice-001",
      "--state",
      "building",
      "--author",
      "devalbo",
      ...viaRelay(),
    ]);
    expect(await dalbo(workspace, ["slice", "set", "slice-001", "--state", "building"])).toEqual({
      code: 2,
      stdout: "dalbo: AUTHOR_REQUIRED: every write says who\n  name yourself with --author\n",
      stderr: "",
    });
    const missing = ["slice", "set", "slice-999", "--state", "building", "--author", "devalbo"];
    expect(await dalbo(workspace, [...missing, ...viaRelay()])).toEqual({
      code: 2,
      stdout: "dalbo: SLICE_NOT_FOUND: no slice slice-999\n  add it before setting it\n",
      stderr: "",
    });
    const done = [
      "slice",
      "set",
      "slice-001",
      "--state",
      "landed-on-parent",
      "--author",
      "devalbo",
    ];
    expect(await dalbo(workspace, [...done, ...viaRelay()])).toEqual({
      code: 2,
      stdout:
        "dalbo: SLICE_MOVE_INVALID: slice-001 has no parent to land on\n  a slice at the top lands on main\n",
      stderr: "",
    });
  });
});
