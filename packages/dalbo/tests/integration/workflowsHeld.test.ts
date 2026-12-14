import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { textsOf } from "../helpers/exportZips.ts";
import { SPAWNS_MS } from "../helpers/olderStores.ts";
import { dalbo, freshWorkspace, type RealRun, storeOf } from "../helpers/realDalbo.ts";
import { migrateEach } from "../helpers/rebuilt.ts";
import { v1SliceFact, v1SliceStartedFact, v1SliceUpdateFact } from "../helpers/v1Facts.ts";
import { type Authored, makeVersionOne } from "../helpers/versionOne.ts";

/**
 * slice-003a2b's workflows, held through the real binary on real stores (cl-rv1's verification, W4,
 * W6 and W7): version 1's states read by the file, a version-1 start given its workflow, and
 * `dalbo init` writing the file. Each `it.fails` until its code is there. Under
 * `TEST_DALBO_STORE_DIR`, the working copy's `dalbo/workflows.json` stands for `main`'s (Q1), so git
 * is never asked; `slices` asks git of a started slice, so a started one is read by `facts export`.
 */

/** Never reached: Evolu writes to its own files, with no relay. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

/** The repo's own file: the one `init` copies is held equal to it, byte for byte (Design 6). */
const REPO_FILE = join(import.meta.dirname, "../../../../dalbo/workflows.json");

const DEVALBO = ["--author", "devalbo"] as const;

/**
 * Version 1's rows: slice-001 `planned` and not started; slice-002 added alone; slice-003 started
 * and `planned`; slice-004 `building` and not started.
 */
const ROWS: readonly Authored[] = [
  { author: "devalbo", fact: v1SliceFact({ slice: "slice-001", name: "first", plan: null }) },
  { author: "devalbo", fact: v1SliceFact({ slice: "slice-002", name: "second", plan: null }) },
  { author: "devalbo", fact: v1SliceFact({ slice: "slice-003", name: "third", plan: null }) },
  { author: "devalbo", fact: v1SliceFact({ slice: "slice-004", name: "fourth", plan: null }) },
  {
    author: "devalbo",
    fact: v1SliceUpdateFact({ slice: "slice-001", state: "planned", owner: null }),
  },
  {
    author: "devalbo",
    fact: v1SliceStartedFact({
      slice: "slice-003",
      branch: "slice-003-third",
      plan: "docs/dalbo/plans/slice-003-third.md",
    }),
  },
  {
    author: "devalbo",
    fact: v1SliceUpdateFact({ slice: "slice-003", state: "planned", owner: null }),
  },
  {
    author: "devalbo",
    fact: v1SliceUpdateFact({ slice: "slice-004", state: "building", owner: null }),
  },
];

/** A workspace with the repo's file, and a version-1 pair of `ROWS`, rebuilt by both runs. */
const migratedIn = async (): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  await mkdir(join(workspace, "dalbo"));
  await writeFile(join(workspace, "dalbo", "workflows.json"), await readFile(REPO_FILE));
  await makeVersionOne(storeOf(workspace), "parity", NO_RELAY, undefined, ROWS);
  const set = await dalbo(workspace, ["init", "--store", "parity", ...DEVALBO]);
  expect(set.code, set.stdout + set.stderr).toBe(0);
  await migrateEach(workspace, "parity");
  return workspace;
};

/** A command's words, none holding a space, as devalbo's: `--author devalbo` after them. */
const words = (command: string): readonly string[] => [...command.split(" "), ...DEVALBO];

/** `args` run, exit 0. */
const ran = async (workspace: FilePath, args: readonly string[]): Promise<RealRun> => {
  const run = await dalbo(workspace, args);
  expect(run.code, `${args.join(" ")}: ${run.stdout}${run.stderr}`).toBe(0);
  return run;
};

/** A CSV's rows by its header's names: the values here hold no comma or quote. */
const rowsOf = (text: string): readonly Readonly<Record<string, string>>[] => {
  const [header = "", ...lines] = text.split("\r\n").filter((line) => line !== "");
  const names = header.split(",");
  return lines.map((line) => {
    const values = line.split(",");
    return Object.fromEntries(names.map((name, at) => [name, values[at] ?? ""]));
  });
};

/** The rows of `kind` the pair holds, as `facts export` gives them, from each store alike. */
const exportedRows = async (
  workspace: FilePath,
  kind: string,
): Promise<readonly Readonly<Record<string, string>>[]> => {
  const each = [];
  for (const store of ["sqlite", "evolu"]) {
    const zip = join(workspace, `${kind}-${store}.zip`);
    const run = await dalbo(workspace, ["facts", "export", zip, ...DEVALBO], {
      DALBO_STORE: store,
    });
    expect(run.code, run.stdout + run.stderr).toBe(0);
    const texts = textsOf(await readFile(zip));
    const name = Object.keys(texts).find((file) => file.split("/").at(-1) === `${kind}.csv`);
    each.push(name === undefined ? [] : rowsOf(texts[name] ?? ""));
  }
  const [sqlite = [], evolu = []] = each;
  expect(evolu).toEqual(sqlite);
  return sqlite;
};

describe("W6: version 1's planned, read as ordered-not-started (Design 3)", () => {
  it.fails(
    "slices shows it so, --state finds it, planned refused, the stored row as it was",
    async () => {
      const workspace = await migratedIn();
      const listed = await ran(workspace, words("slices --state ordered-not-started"));
      expect(listed.stdout).toMatch(/^slice-001 +ordered-not-started +- +first\n$/u);
      for (const args of [
        ["slice", "set", "slice-001", "--state", "planned"],
        ["slices", "--state", "planned"],
      ]) {
        const refused = await dalbo(workspace, [...args, ...DEVALBO]);
        expect(refused.code, refused.stdout).toBe(2);
        expect(refused.stdout).toContain("ordered-not-started");
      }
      const states = await exportedRows(workspace, "sliceStateSet");
      expect(
        states.filter((row) => row.sliceId === "slice-001").map((row) => row.sliceState),
      ).toEqual(["planned"]);
    },
    SPAWNS_MS,
  );
});

describe("W4: a version-1 start given its workflow (Design 5)", () => {
  it.fails(
    "recorded, moved to its start, changed only with a note; refused on a slice not started",
    async () => {
      const workspace = await migratedIn();
      await ran(workspace, words("slice set slice-003 --workflow small"));
      await ran(workspace, words("slice set slice-003 --state planning-build-and-verification"));
      const again = await dalbo(workspace, words("slice set slice-003 --workflow three-part"));
      expect(again.code, again.stdout).toBe(2);
      expect(again.stdout).toContain("--note");
      await ran(workspace, [
        ...words("slice set slice-003 --workflow three-part --note"),
        "the design came back",
      ]);
      const notStarted = await dalbo(workspace, words("slice set slice-004 --workflow small"));
      expect(notStarted.code, notStarted.stdout).toBe(2);
      expect(notStarted.stdout).toContain("slice start");
      const workflows = await exportedRows(workspace, "sliceWorkflowSet");
      expect(workflows.map((row) => [row.sliceId, row.workflowName, row.changedBecause])).toEqual([
        ["slice-003", "small", ""],
        ["slice-003", "three-part", "the design came back"],
      ]);
      const states = await exportedRows(workspace, "sliceStateSet");
      expect(
        states.filter((row) => row.sliceId === "slice-003").map((row) => row.sliceState),
      ).toEqual(["planned", "planning-build-and-verification"]);
    },
    SPAWNS_MS,
  );
});

describe("W7: dalbo init writes the file (Design 6)", () => {
  it.fails(
    "into a workspace with none, byte for byte the repo's, and says to commit it",
    async () => {
      const workspace = await freshWorkspace();
      const set = await ran(workspace, words("init --store sqlite"));
      expect(await readFile(join(workspace, "dalbo", "workflows.json"))).toEqual(
        await readFile(REPO_FILE),
      );
      expect(set.stdout).toContain("dalbo/workflows.json");
    },
    SPAWNS_MS,
  );

  // Holds before the build as after: a file there is never written over.
  it(
    "never over one there, changed",
    async () => {
      const workspace = await freshWorkspace();
      const file = join(workspace, "dalbo", "workflows.json");
      await mkdir(join(workspace, "dalbo"));
      const changed = `${(await readFile(REPO_FILE, "utf8")).trimEnd()}\n\n`;
      await writeFile(file, changed);
      await ran(workspace, words("init --store sqlite"));
      expect(await readFile(file, "utf8")).toBe(changed);
    },
    SPAWNS_MS,
  );
});
