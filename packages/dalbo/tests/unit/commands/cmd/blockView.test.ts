import { describe, expect, it } from "vitest";
import {
  cacheIgnoredSchema,
  commitSchema,
  machineNameSchema,
  targetsFreeTextSchema,
  timestampSchema,
  worktreeNameSchema,
} from "../../../../src/facts/kinds/brands.ts";
import type { DalboFacts, FactOf } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { repoIdSchema } from "../../../../src/facts/storeWhere.ts";
import { seedBoth } from "../../../helpers/fakeContext.ts";
import { cli } from "../../../helpers/cli.ts";
import { workspace } from "../../../helpers/sliceCommands.ts";

/** `dalbo usage --block <id>` (slice-013a, Design 5): how far a block got, its last run. */

/** A block's run as one written by hand might be: its lines, its kind and its repo as given. */
const run = (
  targets: string | null,
  kind: "command-block" | "check" = "command-block",
  repo = "0123456789ab",
): FactOf<DalboFacts, "runStarted"> => ({
  type: "runStarted",
  repoId: repoIdSchema.parse(repo),
  atTime: timestampSchema.parse("2026-12-14T10:00:00.000Z"),
  runKind: kind,
  aboutKind: null,
  aboutId: null,
  atCommit: commitSchema.parse("0".repeat(40)),
  stagesLocation: null,
  stagesBlob: null,
  targetsTyped: targets === null ? null : targetsFreeTextSchema.parse(targets),
  cacheIgnored: cacheIgnoredSchema.parse(false),
  machineName: machineNameSchema.parse("unnamed"),
  worktreeName: worktreeNameSchema.parse("repo"),
});

describe("a block's lines, by dalbo usage --block", () => {
  // Each line's time from its stages, the fake clock a second a reading.
  it("names each line, passed, failed or not run, from the block's last run", async () => {
    const fake = workspace();
    await cli(fake, "cmd", "blk-1", "echo one");
    await cli(
      fake,
      "cmd",
      "blk-1",
      "dalbo slices",
      "dalbo slice set slice-404 --state building",
      "echo after",
    );
    const { code, printed } = await cli(fake, "usage", "--block", "blk-1");
    expect(code).toBe(0);
    expect(printed.at(-1)).toBe(
      [
        "line 1  passed    3000 ms  dalbo slices",
        "line 2  failed    5000 ms  dalbo slice set slice-404 --state building",
        "line 3  not run            echo after",
      ].join("\n"),
    );
  });
});

describe("a block that hasn't run, by dalbo usage --block", () => {
  it("is refused for a block that hasn't run, a run written by hand not taken for one", async () => {
    const fake = workspace();
    const devalbo = agentSchema.parse("devalbo");
    for (const fact of [
      run(null),
      run('blk-9 -- "open'),
      run("BLK -- x"),
      run("blk-9 -- x", "check"),
      run("blk-9 -- x", "command-block", "ba9876543210"),
    ]) {
      seedBoth(fake.rows, fact, devalbo);
    }
    const { code, printed } = await cli(fake, "usage", "--block", "blk-9");
    expect(code).toBe(2);
    expect(printed.join("\n")).toContain("no block blk-9 has run in this repo");
  });
});
